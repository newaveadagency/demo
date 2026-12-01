/* Aqua-Thermo Tehnika – prijedlog web stranice */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  document.body.classList.add("loaded");

  /* zaglavlje + traka napretka */
  var hdr = $(".hdr"), bar = $(".progress"), ticking = false;
  function onScroll() {
    var y = window.scrollY || 0;
    if (hdr) hdr.classList.toggle("small", y > 40);
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0) + ")";
    }
    parallax();
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* paralaksa fotografija */
  var px = $$("[data-parallax]");
  function parallax() {
    if (reduce) return;
    px.forEach(function (img) {
      var r = img.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      img.style.transform = "scale(1.12) translateY(" + (p * -26).toFixed(1) + "px)";
    });
  }
  onScroll();

  /* otkrivanje pri skrolanju + brojači */
  function count(el) {
    var end = parseInt(el.getAttribute("data-count"), 10), start = end > 1000 ? end - 30 : 0, t0 = null, dur = 1400;
    if (reduce) { el.textContent = end; return; }
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(start + (end - start) * e);
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var anims = $$("[data-anim]");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        $$("[data-count]", en.target).forEach(count);
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    anims.forEach(function (el) { io.observe(el); });
  } else {
    anims.forEach(function (el) { el.classList.add("in"); });
  }
  /* sigurnosna mreža: ako se nešto ne otkrije za 4 s, prikaži */
  setTimeout(function () { anims.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("in"); }); }, 4000);

  /* duljine SVG linija */
  $$("path.drawn").forEach(function (p) { try { p.style.setProperty("--len", Math.ceil(p.getTotalLength())); } catch (e) {} });

  /* reflektor i nagib kartica */
  if (fine && !reduce) {
    $$(".card").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        c.style.setProperty("--x", x + "px"); c.style.setProperty("--y", y + "px");
        c.style.transform = "perspective(900px) rotateX(" + ((y / r.height - 0.5) * -5).toFixed(2) + "deg) rotateY(" + ((x / r.width - 0.5) * 6).toFixed(2) + "deg)";
      });
      c.addEventListener("pointerleave", function () { c.style.transform = ""; });
    });
    /* magnetni gumbi */
    $$(".magnet").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty("--mx", ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px");
        b.style.setProperty("--my", ((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1) + "px");
      });
      b.addEventListener("pointerleave", function () { b.style.setProperty("--mx", "0px"); b.style.setProperty("--my", "0px"); });
    });
  }

  /* radno vrijeme uživo (Europe/Zagreb): pon–sub 7–19 */
  function zagrebNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Zagreb", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return { d: days[o.weekday], m: parseInt(o.hour, 10) * 60 + parseInt(o.minute, 10) };
    } catch (e) { var n = new Date(); return { d: n.getDay(), m: n.getHours() * 60 + n.getMinutes() }; }
  }
  var now = zagrebNow(), open = now.d >= 1 && now.d <= 6 && now.m >= 420 && now.m < 1140;
  $$("[data-open]").forEach(function (s) {
    s.classList.toggle("open", open);
    var t = $("span", s);
    if (t) t.textContent = open ? "Sada radimo, do 19 h" : (now.d === 0 || (now.d === 6 && now.m >= 1140) ? "Ne radimo, javite se u ponedjeljak od 7 h" : (now.m < 420 ? "Danas radimo od 7 h" : "Ne radimo, sutra od 7 h"));
  });
  $$(".hours tr[data-day]").forEach(function (tr) { if (+tr.getAttribute("data-day") === now.d) tr.classList.add("today"); });

  /* klizač toplo-hladno */
  var temp = $("#temp"), out = $("#tempOut"), hand = $("#dialHand");
  var states = [
    ["Vodovod i kanalizacija", "vodovodne i kanalizacijske instalacije, popravci i održavanje."],
    ["Klimatizacija", "montaža, popravci i održavanje klima-uređaja."],
    ["Centralno grijanje", "izvođenje instalacija centralnog grijanja, popravci i održavanje."]
  ];
  function setTemp() {
    var v = +temp.value, i = v < 34 ? 0 : (v > 66 ? 2 : 1);
    out.innerHTML = "<b>" + states[i][0] + "</b>: " + states[i][1];
    if (hand) hand.style.transform = "rotate(" + ((v - 50) * 2.4) + "deg)";
  }
  if (temp && out) { temp.addEventListener("input", setTemp); setTemp(); }

  /* obrazac -> pripremljena e-poruka */
  $$("form.lead-form").forEach(function (fm) {
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm), body = [];
      [["ime", "Ime i prezime"], ["telefon", "Telefon"], ["usluga", "Vrsta radova"], ["mjesto", "Mjesto radova"], ["opis", "Opis"]].forEach(function (k) { if (f.get(k[0])) body.push(k[1] + ": " + f.get(k[0])); });
      location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit: " + (f.get("usluga") || "instalacije") + " – " + f.get("ime")) + "&body=" + encodeURIComponent(body.join("\n") + "\n\nPoslano s web stranice Aqua-Thermo Tehnika");
      var ok = $(".ok", fm); if (ok) ok.style.display = "block";
    });
  });
})();
