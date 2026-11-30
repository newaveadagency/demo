/* Dalmatian Adventures – zajednička skripta (demo) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover:hover) and (pointer:fine)").matches;

  /* 1. zaglavlje se smanjuje pri skrolanju + izbornik */
  var nav = $(".nav"), menu = $(".menu"), burger = $(".burger");
  var onNav = function () { if (nav) nav.classList.toggle("small", window.scrollY > 40); };
  window.addEventListener("scroll", onNav, { passive: true }); onNav();
  if (burger && menu) burger.addEventListener("click", function () {
    var o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o ? "true" : "false");
  });
  $$(".menu a").forEach(function (a) { a.addEventListener("click", function () { if (menu) menu.classList.remove("open"); if (burger) burger.setAttribute("aria-expanded", "false"); }); });

  /* 2. otkrivanje: maska redaka (kinetički naslov), clip-path slika, fade-up + 3. brojači */
  var count = function (el) {
    var end = parseInt(el.getAttribute("data-count"), 10);
    if (reduce || !end) { el.textContent = end; return; }
    var t0 = null, dur = 1600;
    var step = function (t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(end * e);
      if (p < 1) requestAnimationFrame(step); else el.textContent = end;
    };
    el.textContent = "0"; requestAnimationFrame(step);
  };
  var reveal = function (el) {
    if (el.classList.contains("in")) return;
    el.classList.add("in");
    $$("[data-count]", el).forEach(count);
    if (el.hasAttribute("data-count")) count(el);
  };
  var hero = $$(".hero [data-anim], .phead [data-anim]");
  setTimeout(function () { hero.forEach(reveal); }, 120);
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -10% 0px" });
    $$("[data-anim]").forEach(function (el) { if (hero.indexOf(el) < 0) io.observe(el); });
  } else $$("[data-anim]").forEach(reveal);

  /* 4. paralaksa heroja, 5. SVG rijeka se crta skrolanjem, 6. vodoravna galerija vođena skrolanjem */
  var par = $$("[data-parallax]"), tl = $("[data-tl]"), draw = tl && $(".river .draw", tl);
  var hg = $(".hgal"), track = hg && $(".hgal-track", hg);
  var wide = function () { return window.matchMedia("(min-width:821px)").matches; };
  var sizeGal = function () {
    if (!hg || !track) return;
    if (reduce || !wide()) { hg.style.height = ""; track.style.transform = ""; return; }
    var extra = Math.max(0, track.scrollWidth - window.innerWidth + 48);
    hg.style.height = (window.innerHeight + extra) + "px";
    hg._extra = extra;
  };
  if (!reduce) {
    if (draw) { draw.style.strokeDasharray = "1"; draw.style.strokeDashoffset = "1"; }
    var ticking = false;
    var frame = function () {
      ticking = false;
      var vh = window.innerHeight;
      par.forEach(function (el) {
        var b = el.getBoundingClientRect(); if (b.bottom < 0 || b.top > vh) return;
        el.style.transform = "translate3d(0," + (window.scrollY * 0.22).toFixed(1) + "px,0)";
      });
      if (draw) {
        var r = tl.getBoundingClientRect(), p = (vh * 0.7 - r.top) / r.height;
        draw.style.strokeDashoffset = String(1 - Math.max(0, Math.min(1, p)));
      }
      if (hg && track && wide() && hg._extra) {
        var g = hg.getBoundingClientRect(), q = Math.max(0, Math.min(1, -g.top / (g.height - vh)));
        track.style.transform = "translate3d(" + (-q * hg._extra).toFixed(1) + "px,0,0)";
      }
    };
    var req = function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", function () { sizeGal(); req(); });
    window.addEventListener("load", function () { sizeGal(); req(); });
    sizeGal(); frame();
  }

  /* 7. beskonačne trake – pokreću se pri prvoj interakciji */
  var mqs = $$(".marq");
  if (mqs.length && !reduce) {
    var evs = ["scroll", "pointermove", "touchstart", "keydown"];
    var go = function () { mqs.forEach(function (m) { m.classList.add("run"); }); evs.forEach(function (ev) { window.removeEventListener(ev, go); }); };
    evs.forEach(function (ev) { window.addEventListener(ev, go, { passive: true }); });
  }

  /* 8. nagib kartica i magnetni gumbi (samo miš) */
  if (!reduce && fine) {
    $$("[data-tilt]").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = "perspective(900px) rotateY(" + (x * 7).toFixed(2) + "deg) rotateX(" + (-y * 7).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
    $$(".hero .btn, .btn-raft").forEach(function (b) {
      if (b.closest("form")) return;
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        b.style.transform = "translate(" + (x * .2).toFixed(1) + "px," + (y * .32).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* 9. harmonika (FAQ) s glatkim otvaranjem */
  $$("details").forEach(function (d) {
    var s = $("summary", d), body = $(".ans", d);
    if (!s || !body || reduce || !body.animate) return;
    s.addEventListener("click", function (e) {
      e.preventDefault();
      if (d.open) {
        var a = body.animate([{ height: body.offsetHeight + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 360, easing: "cubic-bezier(.22,.7,.12,1)" });
        a.onfinish = function () { d.open = false; };
      } else {
        d.open = true;
        body.animate([{ height: "0px", opacity: 0 }, { height: body.offsetHeight + "px", opacity: 1 }], { duration: 500, easing: "cubic-bezier(.22,.7,.12,1)" });
      }
    });
  });

  /* galerija – povećanje */
  var links = $$(".hgal a");
  if (links.length) {
    var lb = document.createElement("div"); lb.className = "lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-label", "Galerija");
    lb.innerHTML = '<img alt=""><button class="x" aria-label="Zatvori">×</button><button class="p" aria-label="Prethodna">‹</button><button class="n" aria-label="Sljedeća">›</button><div class="c"></div>';
    document.body.appendChild(lb);
    var cur = 0, last = null;
    var show = function (i) { cur = (i + links.length) % links.length; var a = links[cur]; $("img", lb).src = a.getAttribute("href"); $("img", lb).alt = ($("img", a) || {}).alt || ""; $(".c", lb).textContent = (cur + 1) + " / " + links.length; lb.classList.add("open"); $(".x", lb).focus(); };
    var close = function () { lb.classList.remove("open"); if (last) last.focus(); };
    links.forEach(function (a, i) { a.addEventListener("click", function (e) { e.preventDefault(); last = a; show(i); }); });
    $(".x", lb).onclick = close;
    $(".p", lb).onclick = function () { show(cur - 1); };
    $(".n", lb).onclick = function () { show(cur + 1); };
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) { if (!lb.classList.contains("open")) return; if (e.key === "Escape") close(); if (e.key === "ArrowLeft") show(cur - 1); if (e.key === "ArrowRight") show(cur + 1); });
  }

  /* odabir izleta u obrascu (?izlet=… s podstranice) */
  var sel = $("#f-izlet");
  if (sel) {
    var m = /[?&]izlet=([^&#]+)/.exec(location.search);
    if (m) { var v = decodeURIComponent(m[1].replace(/\+/g, " ")); $$("option", sel).forEach(function (o) { if (o.textContent === v) sel.value = v; }); }
  }

  /* obrazac → pripremljena e-poruka (mailto) */
  $$("form.lead-form").forEach(function (fm) {
    var d = fm.querySelector("input[type=date]");
    if (d) d.min = new Date().toISOString().slice(0, 10);
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["izlet", "Izlet"], ["datum", "Datum"], ["osobe", "Broj osoba"], ["ime", "Ime i prezime"], ["telefon", "Telefon"], ["email", "E-mail"], ["poruka", "Poruka"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      var subj = "Rezervacija: " + (f.get("izlet") || "izlet") + (f.get("datum") ? ", " + f.get("datum") : "");
      location.href = "mailto:" + (fm.getAttribute("data-mail") || "") + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s raft.hr");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
