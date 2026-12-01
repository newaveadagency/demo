/* AV-AV Zadar – skripta stranice (demo) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* izbornik */
  var burger = $(".burger"), menu = $(".menu");
  function closeMenu() { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  if (burger && menu) {
    burger.addEventListener("click", function () {
      menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", menu.classList.contains("open"));
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  }

  /* zaglavlje se smanjuje + paralaksa (rAF, pasivni scroll) */
  var nav = $(".nav"), par = $$("[data-parallax]"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset;
    if (nav) nav.classList.toggle("small", y > 40);
    if (!reduce) par.forEach(function (el) {
      var r = el.parentNode.getBoundingClientRect(), k = parseFloat(el.dataset.parallax) || 0.06;
      if (r.bottom > 0 && r.top < innerHeight) el.style.transform = "translate3d(0," + ((r.top + r.height / 2 - innerHeight / 2) * -k).toFixed(1) + "px,0) scale(1.1)";
    });
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* kašnjenja (stagger) */
  $$("[data-anim]").forEach(function (el) { if (el.dataset.d) el.style.transitionDelay = (el.dataset.d * 0.11) + "s"; });

  /* hero i naslov podstranice: otkrivaju se odmah pri učitavanju, bez IntersectionObservera
     (Safari ne javlja presjek za elemente maskirane izvan overflow:hidden roditelja) */
  var heroEls = $$(".hero [data-anim], .phead [data-anim]");
  function showHero() { heroEls.forEach(function (el) { el.classList.add("in"); }); }
  if (reduce) showHero(); else requestAnimationFrame(function () { requestAnimationFrame(showHero); });

  /* otkrivanje pri skrolanju */
  var targets = $$("[data-anim]").filter(function (el) { return heroEls.indexOf(el) < 0; });
  var draws = $$(".draw");
  if (reduce || !("IntersectionObserver" in window)) {
    targets.concat(draws).forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    targets.concat(draws).forEach(function (el) { io.observe(el); });
  }
  document.addEventListener("transitionend", function (e) { if (e.target.classList && e.target.classList.contains("in")) e.target.style.transitionDelay = ""; });

  /* otvoreno / zatvoreno – pon–pet 9–19, sub 9–13 (Europe/Zagreb) */
  var now = null;
  try {
    var p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    var g = function (t) { return (p.filter(function (x) { return x.type === t; })[0] || {}).value; };
    now = { d: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(g("weekday")), h: (+g("hour") % 24) + g("minute") / 60 };
  } catch (e) {}
  if (now) {
    var wk = now.d >= 1 && now.d <= 5, sat = now.d === 6;
    var open = (wk && now.h >= 9 && now.h < 19) || (sat && now.h >= 9 && now.h < 13);
    $$("[data-open]").forEach(function (el) {
      el.classList.toggle("open", open);
      el.textContent = open ? ("Sada otvoreno · do " + (sat ? "13" : "19") + " h · Ive Senjanina 12c") : "Sada zatvoreno · Ive Senjanina 12c, Zadar";
    });
    $$("[data-hours] tr").forEach(function (tr) {
      var r = tr.dataset.day.split("-").map(Number);
      if (now.d >= r[0] && now.d <= (r[1] === undefined ? r[0] : r[1])) tr.classList.add("today");
    });
  }

  /* galerija: povećani prikaz */
  var gal = $("[data-gallery]"), lb = $(".lb");
  if (gal && lb) {
    var btns = $$("button", gal), cur = 0, lbImg = $("img", lb), lbCap = $("p", lb), last = null;
    var show = function (i) {
      cur = (i + btns.length) % btns.length;
      var im = $("img", btns[cur]);
      lbImg.src = im.src; lbImg.alt = im.alt; lbCap.textContent = im.alt;
    };
    var openLb = function (i) { last = document.activeElement; show(i); lb.hidden = false; lb.classList.add("open"); $(".x", lb).focus(); };
    var closeLb = function () { lb.classList.remove("open"); lb.hidden = true; if (last) last.focus(); };
    btns.forEach(function (b, i) { b.addEventListener("click", function () { openLb(i); }); });
    $(".x", lb).addEventListener("click", closeLb);
    $(".pv", lb).addEventListener("click", function () { show(cur - 1); });
    $(".nx", lb).addEventListener("click", function () { show(cur + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowLeft") show(cur - 1);
      if (e.key === "ArrowRight") show(cur + 1);
    });
  }

  /* vodoravna traka: povlačenje mišem */
  $$(".strip").forEach(function (s) {
    var down = false, x0 = 0, l0 = 0;
    s.addEventListener("mousedown", function (e) { down = true; x0 = e.pageX; l0 = s.scrollLeft; s.style.scrollSnapType = "none"; });
    window.addEventListener("mouseup", function () { if (down) { down = false; s.style.scrollSnapType = ""; } });
    s.addEventListener("mousemove", function (e) { if (down) { e.preventDefault(); s.scrollLeft = l0 - (e.pageX - x0); } });
  });

  /* obrasci → pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["name", "Ime i prezime"], ["phone", "Telefon"], ["pet", "Ljubimac"], ["service", "Trebam"], ["message", "Poruka"]].forEach(function (k) {
        if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0]));
      });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit – " + (f.get("service") || "AV-AV") + " – " + f.get("name")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice AV-AV");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
