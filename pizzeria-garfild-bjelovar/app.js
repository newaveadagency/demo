/* Pizzeria Garfild, Bjelovar – app.js (bez vanjskih biblioteka) */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var eur = function (c) { return (c / 100).toFixed(2).replace(".", ",") + " €"; };

  /* izbornik na mobitelu */
  var burger = $(".burger"), menu = $("#izbornik");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var o = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", o ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) {
      a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); });
    });
  }

  /* zaglavlje se smanjuje, pizza se okreće i paralaksa (rAF, pasivni scroll) */
  var nav = $(".nav"), spin = $("[data-spin]"), feat = $(".feature .ph img"), ticking = false;
  function onScroll() {
    var y = window.pageYOffset || 0;
    if (nav) nav.classList.toggle("small", y > 40);
    if (!reduce) {
      if (spin) spin.style.transform = "scale(1.2) rotate(" + (y * 0.12).toFixed(1) + "deg)";
      if (feat) {
        var r = feat.parentNode.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) feat.style.transform = "scale(1.12) translate3d(0," + ((r.top - window.innerHeight / 2) * -0.05).toFixed(1) + "px,0)";
      }
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* brojači */
  function count(el) {
    var to = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (reduce) { el.textContent = to; return; }
    var t0 = null, dur = 1200;
    el.textContent = "0";
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* otkrivanje pri skrolanju */
  var targets = $$("[data-anim]");
  function show(el) {
    el.classList.add("in");
    $$("[data-count]", el).forEach(count);
  }
  if (!("IntersectionObserver" in window) || reduce) {
    targets.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) requestAnimationFrame(function () { show(el); });
      else io.observe(el);
    });
  }

  /* magnetni gumbi i nagib kartica (samo miš) */
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (fine && !reduce) {
    $$("[data-magnet]").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
    $$("[data-tilt]").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        if (!c.classList.contains("in")) return;
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(800px) rotateY(" + (x * 8).toFixed(2) + "deg) rotateX(" + (-y * 8).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* veličine pizze (naslovnica) */
  var stage = $("[data-sz-stage]"), out = $("[data-sz-price]");
  $$("[data-sz]").forEach(function (b) {
    if (b.classList.contains("pb")) return;
    b.addEventListener("click", function () {
      $$(".sz-tabs [data-sz]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      if (stage) stage.setAttribute("data-s", b.getAttribute("data-sz"));
      if (out) out.textContent = eur(+b.getAttribute("data-price"));
    });
  });

  /* radno vrijeme: pon–čet 9:00–21:30, pet–sub 9:00–22:00, nedjelja zatvoreno (Europe/Zagreb) */
  var HOURS = { 0: null, 1: [540, 1290], 2: [540, 1290], 3: [540, 1290], 4: [540, 1290], 5: [540, 1320], 6: [540, 1320] };
  var DAYS = ["nedjelja", "ponedjeljak", "utorak", "srijeda", "četvrtak", "petak", "subota"];
  function hm(m) { return Math.floor(m / 60) + ":" + ("0" + (m % 60)).slice(-2); }
  function zagrebNow() {
    try {
      var p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
      return { d: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday), m: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
    } catch (e) { var n = new Date(); return { d: n.getDay(), m: n.getHours() * 60 + n.getMinutes() }; }
  }
  var now = zagrebNow(), h = HOURS[now.d], txt, open = false;
  $$("[data-hours] tr").forEach(function (tr) { if (+tr.getAttribute("data-day") === now.d) tr.classList.add("today"); });
  if (h && now.m >= h[0] && now.m < h[1]) { open = true; txt = "Sada otvoreno · do " + hm(h[1]); }
  else if (h && now.m < h[0]) { txt = "Zatvoreno · otvaramo u " + hm(h[0]); }
  else {
    var nd = (now.d + 1) % 7; while (!HOURS[nd]) nd = (nd + 1) % 7;
    txt = "Zatvoreno · otvaramo " + (nd === (now.d + 1) % 7 ? "sutra" : "u " + DAYS[nd].replace("ponedjeljak", "ponedjeljak")) + " u " + hm(HOURS[nd][0]);
  }
  $$("[data-open]").forEach(function (el) {
    el.classList.add(open ? "open" : "closed");
    var s = $("span", el); if (s) s.textContent = txt;
  });

  /* jelovnik: filter, pretraga, isticanje veličine */
  var chips = $$(".chip"), search = $("[data-search]"), cats = $$("[data-cat]"), empty = $("[data-empty]"), filter = "all";
  function norm(s) { return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d"); }
  function apply() {
    var q = norm(search ? search.value.trim() : ""), any = false;
    cats.forEach(function (c) {
      var ok = filter === "all" || c.getAttribute("data-cat") === filter, vis = 0;
      $$(".item", c).forEach(function (it) {
        var s = ok && (!q || norm(it.textContent).indexOf(q) > -1);
        it.hidden = !s; if (s) vis++;
      });
      var ad = $(".addons", c); if (ad) { ad.hidden = !ok || !!q; if (ad.previousElementSibling) ad.previousElementSibling.hidden = ad.hidden; }
      c.hidden = vis === 0; if (vis) any = true;
    });
    if (empty) empty.hidden = any;
  }
  chips.forEach(function (b) {
    b.addEventListener("click", function () {
      chips.forEach(function (x) { x.classList.toggle("on", x === b); });
      filter = b.getAttribute("data-f"); apply();
    });
  });
  if (search) search.addEventListener("input", apply);
  if (location.hash && cats.length) {
    chips.forEach(function (x) { if ("#" + x.getAttribute("data-f") === location.hash) x.click(); });
  }
  var hs = $$("[data-hs]");
  function hiSize(k) {
    hs.forEach(function (x) { x.setAttribute("aria-pressed", x.getAttribute("data-hs") === k ? "true" : "false"); });
    $$(".pb[data-sz]").forEach(function (p) { p.classList.toggle("hi", p.getAttribute("data-sz") === k); });
  }
  hs.forEach(function (b) { b.addEventListener("click", function () { hiSize(b.getAttribute("data-hs")); }); });
  if (hs.length) hiSize("m");

  /* popis narudžbe */
  var basket = $("[data-basket]");
  if (basket) {
    var KEY = "garfild-popis", list = {};
    try { list = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { list = {}; }
    var priceOf = {};
    $$(".pb").forEach(function (b) {
      var nm = b.closest(".item").getAttribute("data-name"), v = b.getAttribute("data-v");
      priceOf[nm + (v ? " (" + v + ")" : "")] = +b.getAttribute("data-p");
    });
    var ul = $("[data-blist]", basket), none = $("[data-bnone]", basket), tot = $("[data-btotal]", basket), cnt = $("[data-bcount]", basket);
    var save = function () { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} };
    var render = function () {
      ul.innerHTML = ""; var sum = 0, n = 0;
      Object.keys(list).forEach(function (k) {
        if (!priceOf[k] || list[k] < 1) { delete list[k]; return; }
        var q = list[k], li = document.createElement("li");
        sum += q * priceOf[k]; n += q;
        li.innerHTML = '<span class="q"></span><span class="nm"></span><span><button type="button" aria-label="Manje">−</button> <button type="button" aria-label="Više">+</button></span>';
        $(".q", li).textContent = q + "×"; $(".nm", li).textContent = k + " · " + eur(q * priceOf[k]);
        var bs = $$("button", li);
        bs[0].addEventListener("click", function () { list[k]--; save(); render(); });
        bs[1].addEventListener("click", function () { list[k]++; save(); render(); });
        ul.appendChild(li);
      });
      none.hidden = n > 0; ul.hidden = n === 0;
      tot.textContent = eur(sum);
      cnt.textContent = n + (n % 10 === 1 && n % 100 !== 11 ? " stavka" : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? " stavke" : " stavki"));
    };
    $$(".pb").forEach(function (b) {
      b.addEventListener("click", function () {
        var nm = b.closest(".item").getAttribute("data-name"), v = b.getAttribute("data-v"), k = nm + (v ? " (" + v + ")" : "");
        list[k] = (list[k] || 0) + 1; save(); render();
        b.classList.add("pop"); setTimeout(function () { b.classList.remove("pop"); }, 200);
      });
    });
    var copy = $("[data-bcopy]", basket);
    copy.addEventListener("click", function () {
      var lines = Object.keys(list).map(function (k) { return list[k] + "× " + k; });
      if (!lines.length) return;
      var t = "Pizzeria Garfild – moj popis:\n" + lines.join("\n") + "\nUkupno: " + tot.textContent;
      var done = function () { copy.textContent = "Kopirano ✓"; setTimeout(function () { copy.textContent = "Kopiraj popis"; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, function () { window.prompt("Kopirajte popis:", t); });
      else window.prompt("Kopirajte popis:", t);
    });
    render();
  }
})();
