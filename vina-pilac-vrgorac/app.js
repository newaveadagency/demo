/* Vinarija Pilač – demo: animacije, izbornik, filtri, obrasci (mailto) */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. zaglavlje se smanjuje pri skrolanju */
  var nav = $(".nav");
  function onScroll() { if (nav) nav.classList.toggle("small", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* izbornik na mobitelu */
  var burger = $(".burger"), menu = $("#izbornik");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* 2. otkrivanje pri skrolanju (fade-up, scale, arch clip-path, maska naslova) */
  var anims = $$("[data-anim]");
  function show(el) {
    var d = parseInt(el.getAttribute("data-d") || "0", 10);
    el.style.transitionDelay = reduce ? "0s" : (d * 0.09) + "s";
    el.classList.add("in");
  }
  if (reduce || !("IntersectionObserver" in window)) {
    anims.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    anims.forEach(function (el) {
      /* hero je odmah vidljiv: maskirani redovi naslova su izrezani roditeljem, pa ih IO ne bi vidio */
      if (el.closest(".hero, .phero")) { requestAnimationFrame(function () { show(el); }); }
      else io.observe(el);
    });
  }

  /* 3. brojači */
  function fmt(n, dec) {
    return dec ? n.toFixed(dec).replace(".", ",") : Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  $$("[data-count]").forEach(function (el) {
    var target = parseFloat(el.getAttribute("data-count")), dec = parseInt(el.getAttribute("data-dec") || "0", 10);
    if (reduce || !("IntersectionObserver" in window)) { el.textContent = fmt(target, dec); return; }
    var o = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      o.disconnect();
      var t0 = null, dur = 1600;
      function step(t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(target * e, dec);
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }, { threshold: 0.6 });
    o.observe(el);
  });

  /* 4. paralaksa slika (rAF, pasivni scroll) */
  var par = $$("[data-parallax]");
  if (par.length && !reduce) {
    var ticking = false;
    function upd() {
      var vh = window.innerHeight;
      par.forEach(function (img) {
        var r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var k = parseFloat(img.getAttribute("data-parallax"));
        var off = (r.top + r.height / 2 - vh / 2) * -k;
        img.style.transform = "translateY(" + off.toFixed(1) + "px) scale(1.15)";
      });
      ticking = false;
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* 5. SVG crtanje linija (stroke-dashoffset) */
  $$("[data-draw]").forEach(function (p) {
    if (reduce || !p.getTotalLength) return;
    var len = p.getTotalLength();
    p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
    var svg = p.ownerSVGElement;
    var o = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      o.disconnect();
      p.style.transition = "stroke-dashoffset 2.2s ease";
      p.style.strokeDashoffset = 0;
    }, { threshold: 0.1 });
    o.observe(svg);
  });

  /* 6. nagib kartica vina i magnetni gumbi */
  if (!reduce && window.matchMedia("(hover:hover)").matches) {
    $$("[data-tilt]").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(900px) rotateY(" + (x * 7) + "deg) rotateX(" + (-y * 7) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
    $$(".btn").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.15) + "px," + ((e.clientY - r.top - r.height / 2) * 0.25) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* filtri vina */
  var fbtns = $$(".filters button");
  fbtns.forEach(function (b) {
    b.addEventListener("click", function () {
      fbtns.forEach(function (x) { x.classList.toggle("on", x === b); });
      var f = b.getAttribute("data-f");
      $$(".grid-w.all .wine").forEach(function (w) {
        w.classList.toggle("hide", f !== "sve" && w.getAttribute("data-type") !== f);
        w.classList.add("in");
      });
    });
  });

  /* gumb „Naruči” predodabire vino */
  function preselect(name) {
    var sel = $("#wine-select");
    if (!sel || !name) return;
    for (var i = 0; i < sel.options.length; i++) {
      if (sel.options[i].text.indexOf(name + " –") === 0) { sel.selectedIndex = i; break; }
    }
  }
  $$("[data-wine]").forEach(function (a) {
    a.addEventListener("click", function () { try { sessionStorage.setItem("pilac-wine", a.getAttribute("data-wine")); } catch (e) {} preselect(a.getAttribute("data-wine")); });
  });
  try { preselect(sessionStorage.getItem("pilac-wine")); } catch (e) {}

  /* obrasci: pripremljeni e-mail */
  var labels = [["topic", "Tema"], ["wine", "Vino"], ["qty", "Količina (boca)"], ["delivery", "Preuzimanje"], ["date", "Datum"], ["people", "Broj osoba"], ["name", "Ime i prezime"], ["phone", "Telefon"], ["address", "Adresa"], ["message", "Poruka"]];
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      labels.forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      var subj = (fm.getAttribute("data-subject") || "Upit") + " – " + (f.get("topic") || f.get("wine") || "Vinarija Pilač") + " – " + f.get("name");
      location.href = "mailto:" + fm.getAttribute("data-mail") + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice Vinarije Pilač");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
