/* The Puppy Pad – site script (demo) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* mobile menu */
  var burger = $(".burger"), menu = $(".menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", menu.classList.contains("open"));
    });
    $$(".menu a").forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* header shrinks on scroll */
  var nav = $(".nav");
  var onScroll = function () { if (nav) nav.classList.toggle("small", window.scrollY > 40); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* counters */
  function count(el) {
    var end = parseInt(el.getAttribute("data-count"), 10);
    if (isNaN(end) || reduce) return;
    var start = end > 1000 ? end - 40 : 0, t0 = null, dur = end > 1000 ? 1400 : 1100;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(start + (end - start) * e);
      if (p < 1) requestAnimationFrame(step); else el.textContent = end;
    }
    requestAnimationFrame(step);
  }

  /* reveal on scroll */
  var items = $$("[data-anim]");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        $$("[data-count]", e.target).forEach(count);
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  if (!reduce) {
    /* magnetic buttons */
    $$(".magnet").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.translate = ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px " + ((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1) + "px";
      });
      b.addEventListener("pointerleave", function () { b.style.translate = ""; });
    });

    /* card tilt */
    $$(".tilt").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(700px) rotateY(" + (x * 10).toFixed(2) + "deg) rotateX(" + (-y * 10).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("pointerleave", function () { c.style.transform = ""; });
    });

    /* gentle parallax on hero bubbles */
    var bubs = $$(".hero-art .bub");
    if (bubs.length) {
      var ticking = false;
      window.addEventListener("scroll", function () {
        if (ticking) return; ticking = true;
        requestAnimationFrame(function () {
          var y = window.scrollY;
          if (y < 900) bubs.forEach(function (b, i) { b.style.marginTop = (y * (0.05 + i * 0.035)).toFixed(1) + "px"; });
          ticking = false;
        });
      }, { passive: true });
    }

    /* pop a bubble burst when a button is pressed */
    $$(".btn").forEach(function (b) {
      b.addEventListener("pointerdown", function (e) {
        for (var i = 0; i < 6; i++) {
          var s = document.createElement("span");
          var a = Math.PI * 2 * i / 6, d = 26 + Math.random() * 16;
          s.setAttribute("aria-hidden", "true");
          s.style.cssText = "position:fixed;left:" + e.clientX + "px;top:" + e.clientY + "px;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;border:2px solid #8fd2f8;background:rgba(255,255,255,.7);pointer-events:none;z-index:999;transition:transform .5s ease-out,opacity .5s";
          document.body.appendChild(s);
          (function (s, a, d) {
            requestAnimationFrame(function () { requestAnimationFrame(function () { s.style.transform = "translate(" + Math.cos(a) * d + "px," + Math.sin(a) * d + "px) scale(1.4)"; s.style.opacity = "0"; }); });
            setTimeout(function () { s.remove(); }, 600);
          })(s, a, d);
        }
      });
    });
  }

  /* year */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* appointment form -> prepared email */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Name"], ["phone", "Phone"], ["pet", "Pet's name"], ["breed", "Breed & size"], ["location", "Location"], ["service", "Service"], ["message", "Preferred days / notes"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      var subj = "Grooming request – " + (f.get("pet") || f.get("name")) + " (" + String(f.get("location") || "").split(" –")[0] + ")";
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body.join("\n"));
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
