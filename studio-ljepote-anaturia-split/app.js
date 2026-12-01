/* Studio ljepote Anaturia – interakcije (bez vanjskih biblioteka) */
(function () {
  "use strict";
  window.__anat = true;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var html = document.documentElement;

  /* 1) Zaglavlje se smanjuje pri skrolanju + izbornik na mobitelu */
  var nav = $(".nav");
  function onScrollNav() { if (nav) nav.classList.toggle("small", window.scrollY > 40); }
  onScrollNav();
  window.addEventListener("scroll", onScrollNav, { passive: true });
  var burger = $(".burger");
  if (burger) burger.addEventListener("click", function () {
    var o = nav.classList.toggle("open");
    burger.setAttribute("aria-expanded", o ? "true" : "false");
  });
  $$(".menu a").forEach(function (a) { a.addEventListener("click", function () { nav.classList.remove("open"); }); });

  /* 2) Hero: naslov izlazi ispod maske odmah pri učitavanju (bez IntersectionObservera, zbog Safarija) */
  $$(".hero [data-anim], .page-hero [data-anim], .flourish").forEach(function (el, i) {
    setTimeout(function () { el.classList.add("in"); }, reduce ? 0 : 120 + i * 140);
  });

  /* 3) Otkrivanje pri skrolanju */
  var rest = $$("[data-anim]").filter(function (el) { return !el.closest(".hero, .page-hero"); });
  if (reduce || !("IntersectionObserver" in window)) {
    rest.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rest.forEach(function (el) { io.observe(el); });
  }

  /* 4) Kinetički tekst: riječi koje se izmjenjuju */
  var words = $$(".rot .words span");
  if (words.length > 1 && !reduce) {
    var wi = 0;
    setInterval(function () {
      var cur = words[wi]; cur.classList.remove("cur"); cur.classList.add("out");
      wi = (wi + 1) % words.length;
      var nx = words[wi]; nx.classList.remove("out");
      void nx.offsetWidth; nx.classList.add("cur");
      setTimeout(function () { cur.classList.remove("out"); }, 750);
    }, 2200);
  } else { html.classList.add("no-rot"); }

  /* 5) Brojači */
  var counters = $$("[data-count]");
  function count(el) {
    var to = parseInt(el.getAttribute("data-count"), 10), t0 = null, dur = 1600;
    if (reduce) { el.textContent = to; return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { count(e.target.__c); cio.unobserve(e.target); } });
    }, { threshold: 0.4 });
    counters.forEach(function (c) { c.parentNode.__c = c; cio.observe(c.parentNode); });
  }

  /* 6) Paralaksa fotografije u heroju + vodoravna galerija vezana uz skrolanje */
  var par = $(".par");
  var hg = $(".hg"), track = hg && $(".hg-track", hg), prog = hg && $(".prog", hg);
  var wide = window.matchMedia("(min-width: 900px)");
  function setupHG() {
    if (!hg) return;
    if (reduce || !wide.matches) { hg.classList.remove("pin"); track.style.transform = ""; return; }
    hg.classList.add("pin");
    var dist = Math.max(0, track.scrollWidth - window.innerWidth);
    hg.style.setProperty("--hg-h", (window.innerHeight + dist) + "px");
    hg.__dist = dist;
  }
  var ticking = false;
  function frame() {
    ticking = false;
    if (par && !reduce) {
      var r = par.parentNode.getBoundingClientRect();
      if (r.bottom > 0) par.style.transform = "translateY(" + (-(window.scrollY * 0.08)) + "px)";
    }
    if (hg && hg.classList.contains("pin")) {
      var rr = hg.getBoundingClientRect(), total = hg.offsetHeight - window.innerHeight;
      var p = Math.min(1, Math.max(0, -rr.top / (total || 1)));
      track.style.transform = "translateX(" + (-p * hg.__dist) + "px)";
      if (prog) prog.style.setProperty("--p", p.toFixed(3));
    } else if (hg && prog) {
      var m = track.scrollWidth - track.clientWidth;
      prog.style.setProperty("--p", m > 0 ? (track.scrollLeft / m).toFixed(3) : 0);
    }
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener("scroll", req, { passive: true });
  if (track) track.addEventListener("scroll", req, { passive: true });
  window.addEventListener("resize", function () { setupHG(); req(); });
  window.addEventListener("load", function () { setupHG(); req(); });
  setupHG(); req();

  /* 7) Mikrointerakcije: magnetni gumb i reflektor na karticama */
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    $$(".mag").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty("--mx", ((e.clientX - r.left - r.width / 2) * 0.25) + "px");
        b.style.setProperty("--my", ((e.clientY - r.top - r.height / 2) * 0.35) + "px");
      });
      b.addEventListener("mouseleave", function () { b.style.setProperty("--mx", "0px"); b.style.setProperty("--my", "0px"); });
    });
    $$(".card").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty("--x", (e.clientX - r.left) + "px");
        c.style.setProperty("--y", (e.clientY - r.top) + "px");
      });
    });
  }

  /* 8) Radno vrijeme uživo (Europe/Zagreb): pon–pet 8–20 */
  function zagrebNow() {
    try {
      var f = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      var o = {}; f.forEach(function (p) { o[p.type] = p.value; });
      var d = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[o.weekday];
      return { d: d, m: parseInt(o.hour, 10) % 24 * 60 + parseInt(o.minute, 10) };
    } catch (e) { var n = new Date(); return { d: n.getDay(), m: n.getHours() * 60 + n.getMinutes() }; }
  }
  var now = zagrebNow();
  var openNow = now.d >= 1 && now.d <= 5 && now.m >= 480 && now.m < 1200;
  $$("[data-status]").forEach(function (s) {
    var t = $(".st-txt", s);
    s.classList.toggle("open", openNow);
    if (!t) return;
    if (openNow) t.textContent = "Sada radimo · do 20:00";
    else if (now.d >= 1 && now.d <= 5 && now.m < 480) t.textContent = "Zatvoreno · otvaramo u 8:00";
    else if (now.d >= 1 && now.d <= 4) t.textContent = "Zatvoreno · otvaramo sutra u 8:00";
    else t.textContent = "Zatvoreno · otvaramo u ponedjeljak u 8:00";
  });
  $$(".hours tr[data-day]").forEach(function (tr) { tr.classList.toggle("today", parseInt(tr.getAttribute("data-day"), 10) === now.d); });

  /* 9) Harmonika: glatko otvaranje */
  $$(".faq details").forEach(function (d) {
    var s = $("summary", d), a = $(".ans", d);
    s.addEventListener("click", function (e) {
      if (reduce || !a.animate) return;
      e.preventDefault();
      if (d.open) {
        var h = a.offsetHeight;
        a.animate([{ height: h + "px" }, { height: "0px" }], { duration: 300, easing: "ease" }).onfinish = function () { d.open = false; };
      } else {
        d.open = true;
        var h2 = a.offsetHeight;
        a.animate([{ height: "0px" }, { height: h2 + "px" }], { duration: 350, easing: "ease" });
      }
    });
  });

  /* 10) Cjenik: kartice kategorija i zbroj odabranih usluga */
  var tabs = $$(".tabs a");
  if (tabs.length && "IntersectionObserver" in window) {
    var tio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          tabs.forEach(function (t) {
            var on = t.getAttribute("href") === "#" + e.target.id;
            t.classList.toggle("on", on);
            if (on && t.parentNode.scrollTo) t.parentNode.scrollTo({ left: t.offsetLeft - 20, behavior: reduce ? "auto" : "smooth" });
          });
        }
      });
    }, { rootMargin: "-35% 0px -60% 0px" });
    $$(".plist").forEach(function (p) { tio.observe(p); });
  }
  var calc = $(".calc");
  if (calc) {
    var boxes = $$(".pi input");
    function upd() {
      var sum = 0, min = 0, n = 0;
      boxes.forEach(function (b) { if (b.checked) { n++; sum += +b.getAttribute("data-price"); min += +b.getAttribute("data-min"); } });
      $("[data-total]", calc).textContent = sum + " €";
      $("[data-dur]", calc).textContent = "· " + (min >= 60 ? Math.floor(min / 60) + " h " + (min % 60 ? (min % 60) + " min" : "") : min + " min");
      $("[data-list]", calc).textContent = n + (n === 1 ? " usluga" : (n > 1 && n < 5 ? " usluge" : " usluga")) + " · okvirno";
      calc.classList.toggle("show", n > 0);
    }
    boxes.forEach(function (b) { b.addEventListener("change", upd); });
  }

  /* 11) Obrazac za upit: slaže pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime"], ["phone", "Telefon"], ["service", "Usluga"], ["day", "Željeni dan"], ["time", "Okvirno vrijeme"], ["message", "Napomena"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent("Upit za termin – " + (f.get("service") || "") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice Studija ljepote Anaturia");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
