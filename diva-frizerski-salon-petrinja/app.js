/* DIVA frizerski salon – interakcije (bez vanjskih skripti) */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches;

  /* izbornik na mobitelu */
  var burger = $(".burger"), menu = $("#izbornik");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var o = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", o ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* zaglavlje se smanjuje */
  var nav = $(".nav");
  function onScroll() { if (nav) nav.classList.toggle("small", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* naslov heroja: riječi izranjaju odmah */
  $$(".hero h1 .w[data-anim], .stack figure[data-anim]").forEach(function (w) {
    var d = +(w.dataset.d || 0);
    setTimeout(function () { w.classList.add("in"); }, reduce ? 0 : 120 + d * 130);
  });

  /* otkrivanje pri skrolanju */
  var items = $$("[data-anim]").filter(function (el) { return !el.closest(".hero h1") && !el.closest(".stack"); });
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, d = +(el.dataset.d || 0);
        el.style.transitionDelay = (d * 0.08) + "s";
        el.classList.add("in");
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* brojači */
  var counters = $$("[data-count]");
  function runCount(el) {
    var end = +el.dataset.count, t0 = null, dur = 1600;
    if (reduce) { el.textContent = end; return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = v;
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = "0";
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { runCount(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  }

  /* paralaksa fotografija */
  var par = $$("[data-parallax]");
  if (!reduce && par.length) {
    var ticking = false;
    var upd = function () {
      var vh = window.innerHeight;
      par.forEach(function (img) {
        var r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var off = (r.top + r.height / 2 - vh / 2) * (+img.dataset.parallax);
        img.style.transform = "translateY(" + off.toFixed(1) + "px) scale(1.12)";
      });
      ticking = false;
    };
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* reflektor koji prati kursor */
  var spotHost = $("[data-spot]");
  if (spotHost && fine && !reduce) {
    spotHost.addEventListener("pointermove", function (e) {
      var r = spotHost.getBoundingClientRect();
      spotHost.style.setProperty("--x", (e.clientX - r.left) + "px");
      spotHost.style.setProperty("--y", (e.clientY - r.top) + "px");
    });
  }

  /* nagib staklenih kartica + sjaj */
  if (fine && !reduce) {
    $$("[data-tilt]").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty("--ry", ((x - 0.5) * 8).toFixed(2) + "deg");
        c.style.setProperty("--rx", ((0.5 - y) * 8).toFixed(2) + "deg");
        c.style.setProperty("--cx", (x * 100) + "%");
        c.style.setProperty("--cy", (y * 100) + "%");
      });
      c.addEventListener("pointerleave", function () { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
    });
    /* magnetni gumbi */
    $$("[data-magnet]").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty("--mx", ((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1) + "px");
        b.style.setProperty("--my", ((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1) + "px");
      });
      b.addEventListener("pointerleave", function () { b.style.setProperty("--mx", "0px"); b.style.setProperty("--my", "0px"); });
    });
  }

  /* radno vrijeme: danas + otvoreno/zatvoreno */
  var H = { 1: [8, 19], 2: [8, 19], 3: [8, 19], 4: [8, 19], 5: [8, 19], 6: [8, 14], 0: null };
  var now = new Date(), day = now.getDay(), h = now.getHours() + now.getMinutes() / 60, slot = H[day];
  var open = !!(slot && h >= slot[0] && h < slot[1]);
  $$("[data-hours] tr").forEach(function (tr) { if (+tr.dataset.day === day) tr.classList.add("today"); });
  $$("[data-open]").forEach(function (el) {
    var dot = $(".dot", el), st = $(".st", el);
    if (dot) dot.classList.toggle("open", open);
    if (st) st.textContent = open ? "Sada otvoreno · do " + slot[1] + ":00" : "Sada zatvoreno · pon–pet 8–19, sub 8–14";
  });

  /* galerija */
  var lb = $(".lb"), shots = $$(".gal button"), cur = 0;
  if (lb && shots.length) {
    var big = $("img", lb);
    var show = function (i) {
      cur = (i + shots.length) % shots.length;
      var im = $("img", shots[cur]);
      big.src = im.getAttribute("src"); big.alt = im.alt;
    };
    var shut = function () { lb.classList.remove("open"); if (shots[cur]) shots[cur].focus(); };
    shots.forEach(function (b, i) { b.addEventListener("click", function () { show(i); lb.classList.add("open"); $(".x", lb).focus(); }); });
    $(".x", lb).addEventListener("click", shut);
    $(".pv", lb).addEventListener("click", function () { show(cur - 1); });
    $(".nx", lb).addEventListener("click", function () { show(cur + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) shut(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") shut(); else if (e.key === "ArrowLeft") show(cur - 1); else if (e.key === "ArrowRight") show(cur + 1);
    });
  }

  /* obrazac → pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["service", "Usluga"], ["date", "Željeni dan"], ["message", "Poruka"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit za termin – " + (f.get("service") || "") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice salona DIVA");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
