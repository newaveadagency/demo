/* Konoba 2. Peron – interakcije i animacije (bez vanjskih biblioteka) */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* izbornik na mobitelu */
  var burger = $(".burger"), menu = $("#izbornik");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }); });
  }

  /* zaglavlje se smanjuje pri skrolanju */
  var nav = $(".nav");
  var onScroll = function () { if (nav) nav.classList.toggle("small", window.scrollY > 40); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* duljina crte za iscrtavanje (pruga u priči) */
  $$(".line .draw path").forEach(function (p) {
    try { p.style.setProperty("--len", Math.ceil(p.getTotalLength())); } catch (e) {}
  });

  /* brojač (Falstaff bodovi) */
  var count = function (el) {
    var to = parseInt(el.getAttribute("data-count"), 10);
    if (isNaN(to) || reduce) return;
    var t0 = null, dur = 1400;
    var step = function (t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = String(Math.round(to * e));
      if (k < 1) requestAnimationFrame(step); else el.textContent = String(to);
    };
    requestAnimationFrame(step);
  };

  /* ploča polazaka: slova se „prevrću” pa stanu na pravom tekstu */
  var flip = function (el) {
    var final = el.getAttribute("data-flip") || el.textContent;
    if (reduce) { el.textContent = final; return; }
    var chars = "ABCDEFGHIJKLMNOPRSTUVZ0123456789:–", n = 0, max = 16;
    var id = setInterval(function () {
      n++;
      var out = "";
      for (var i = 0; i < final.length; i++) {
        out += (n > max * (i + 1) / final.length || final[i] === " ") ? final[i] : chars[Math.floor(Math.random() * chars.length)];
      }
      el.textContent = out;
      if (n >= max) { clearInterval(id); el.textContent = final; }
    }, 55);
  };

  /* otkrivanje pri skrolanju */
  var items = $$("[data-anim]");
  var reveal = function (el) {
    if (el.classList.contains("in")) return;
    el.classList.add("in");
    $$("[data-count]", el).forEach(count);
    $$(".flip", el).forEach(function (f, i) { setTimeout(function () { flip(f); }, 250 + i * 220); });
  };
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        reveal(x.target);
        io.unobserve(x.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { io.observe(el); });
    setTimeout(function () {
      items.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) reveal(el); });
    }, 1200);
  }

  /* paralaksa slika u lučnim okvirima */
  var par = $$("[data-parallax]");
  if (par.length && !reduce) {
    var ticking = false;
    var upd = function () {
      ticking = false;
      par.forEach(function (img) {
        var r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        var k = parseFloat(img.getAttribute("data-parallax")) || 0.06;
        var off = (r.top + r.height / 2 - innerHeight / 2) * k;
        img.style.transform = "translate3d(0," + off.toFixed(1) + "px,0)";
      });
    };
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* nagib kartica i magnetni gumbi */
  if (fine && !reduce) {
    $$(".tilt").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(900px) rotateY(" + (x * 7).toFixed(2) + "deg) rotateX(" + (-y * 7).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
    $$(".magnet").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
  }

  /* pitanja: otvoreno samo jedno */
  $$(".faq details").forEach(function (d, i, all) {
    d.addEventListener("toggle", function () { if (d.open) all.forEach(function (o) { if (o !== d) o.open = false; }); });
  });

  /* jelovnik: označi kategoriju koja je na ekranu */
  var cats = $$(".cats a");
  if (cats.length && "IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        cats.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + x.target.id); });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    $$(".msec[id]").forEach(function (s) { cio.observe(s); });
  }

  /* rezervacija: pripremljeni e-mail */
  $$("form.lead-form").forEach(function (fm) {
    var d = fm.querySelector("[name=datum]");
    if (d) d.min = new Date().toISOString().slice(0, 10);
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["ime", "Ime"], ["telefon", "Telefon"], ["datum", "Datum"], ["vrijeme", "Vrijeme"], ["osobe", "Broj osoba"], ["poruka", "Napomena"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      var subj = "Rezervacija stola – " + (f.get("datum") || "") + " " + (f.get("vrijeme") || "") + ", " + (f.get("osobe") || "") + " os.";
      var ok = $(".ok", fm), mail = (fm.dataset.mail || "").trim(), tel = fm.dataset.tel || "";
      if (mail) {
        location.href = "mailto:" + mail + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body.join("\n"));
        if (ok) { ok.textContent = "Otvara se vaš program za e-poštu s pripremljenom porukom. Ako se ne otvori, nazovite nas na 052 684 099."; ok.style.display = "block"; }
      } else if (ok) {
        ok.textContent = "Vaš upit:\n" + body.join("\n") + "\n\nNazovite nas: " + tel;
        ok.style.display = "block";
      }
    });
  });
})();
