/* Apartmani Bulum, Perna (Pelješac) – skripta stranice (demo) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var editing = function () { return document.documentElement.classList.contains("cms-edit"); };

  /* izbornik */
  var burger = $(".burger"), menu = $(".menu");
  function closeMenu() { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  if (burger && menu) {
    burger.addEventListener("click", function () {
      menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", menu.classList.contains("open") ? "true" : "false");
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
      var r = el.parentNode.getBoundingClientRect(), vh = window.innerHeight;
      if (r.bottom > 0 && r.top < vh) el.style.transform = "translate3d(0," + ((r.top + r.height / 2 - vh / 2) * -0.1).toFixed(1) + "px,0)";
    });
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* brojači */
  function fmt(v, dec) { return dec ? v.toFixed(dec).replace(".", ",") : String(Math.round(v)); }
  function count(el) {
    var to = parseFloat(el.dataset.count), dec = parseInt(el.dataset.dec || "0", 10), dur = 1600, t0 = null, from = dec ? Math.max(0, to - 2) : 0;
    if (reduce) { el.textContent = fmt(to, dec); return; }
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (to - from) * e, dec);
      if (p < 1) requestAnimationFrame(step); else el.textContent = fmt(to, dec);
    }
    requestAnimationFrame(step);
    setTimeout(function () { el.textContent = fmt(to, dec); }, dur + 300);
  }

  /* duljina putanje za SVG crtanje */
  $$(".route .path").forEach(function (p) { try { p.style.setProperty("--len", Math.ceil(p.getTotalLength() * 1.05)); } catch (e) {} });

  /* pločice u heroju: kašnjenje po pločici (šahovnica se okreće) */
  $$(".tiles i").forEach(function (t, i) { t.style.transitionDelay = (0.6 + ((i % 4) + Math.floor(i / 4)) * 0.08).toFixed(2) + "s"; });

  /* otkrivanja: hero se otkriva odmah po učitavanju (bez IntersectionObservera, radi Safarija) */
  $$("[data-anim]").forEach(function (el) { if (el.dataset.d) el.style.transitionDelay = (el.dataset.d * 0.1) + "s"; });
  var heroEls = $$(".hero [data-anim], .page-hero [data-anim]");
  requestAnimationFrame(function () { requestAnimationFrame(function () { heroEls.forEach(function (el) { el.classList.add("in"); }); }); });
  var targets = $$("[data-anim]").filter(function (el) { return heroEls.indexOf(el) < 0; }), counters = $$("[data-count]");
  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach(function (el) { el.classList.add("in"); });
    counters.forEach(function (el) { el.textContent = fmt(parseFloat(el.dataset.count), parseInt(el.dataset.dec || "0", 10)); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    targets.forEach(function (el) { io.observe(el); });
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }
  /* sigurnosna mreža: ništa ne ostaje skriveno */
  setTimeout(function () { heroEls.forEach(function (el) { el.classList.add("in"); }); }, 2500);
  document.addEventListener("transitionend", function (e) { if (e.target.classList && e.target.classList.contains("in") && e.target.parentNode && !e.target.parentNode.classList.contains("tiles")) e.target.style.transitionDelay = ""; });

  /* magnetni gumbi i nagib kartica */
  if (fine && !reduce) {
    $$(".magnet").forEach(function (b) {
      b.addEventListener("mousemove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + "px)";
      });
      b.addEventListener("mouseleave", function () { b.style.transform = ""; });
    });
    $$(".tilt").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(900px) rotateY(" + (x * 5).toFixed(2) + "deg) rotateX(" + (-y * 5).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* harmonika: otvoreno je samo jedno pitanje */
  var dets = $$(".acc details");
  dets.forEach(function (d) { d.addEventListener("toggle", function () { if (d.open) dets.forEach(function (o) { if (o !== d) o.open = false; }); }); });

  /* filtar galerije */
  var tabs = $$(".tabs button");
  tabs.forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.dataset.f;
      tabs.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      $$(".gal a").forEach(function (a) { a.classList.toggle("hide", f !== "sve" && a.dataset.c !== f); });
    });
  });

  /* povećanje fotografija */
  var lb = $(".lb");
  if (lb) {
    var lbImg = $("img", lb), lbCap = $("p", lb), list = [], idx = 0, last = null;
    var show = function (i) {
      idx = (i + list.length) % list.length;
      var a = list[idx], im = $("img", a);
      lbImg.src = a.getAttribute("href"); lbImg.alt = im ? im.alt : "";
      lbCap.textContent = im ? im.alt : "";
    };
    var close = function () { lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; if (last) last.focus(); };
    $$("[data-lightbox] a").forEach(function (a) {
      a.addEventListener("click", function (e) {
        if (editing()) return;
        e.preventDefault();
        list = $$("[data-lightbox] a").filter(function (x) { return !x.classList.contains("hide"); });
        last = a; show(list.indexOf(a));
        lb.classList.add("open"); lb.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; $(".x", lb).focus();
      });
    });
    $(".x", lb).addEventListener("click", close);
    $(".pv", lb).addEventListener("click", function () { show(idx - 1); });
    $(".nx", lb).addEventListener("click", function () { show(idx + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") show(idx - 1); else if (e.key === "ArrowRight") show(idx + 1);
    });
  }

  /* obrazac: s data-mail otvara e-mail; bez njega složi tekst upita, kopira ga i ponudi poziv */
  function hrDate(v) { if (!v) return ""; var p = v.split("-"); return p.length === 3 ? (+p[2]) + ". " + (+p[1]) + ". " + p[0] + "." : v; }
  $$("form.lead-form").forEach(function (fm) {
    var a = fm.querySelector("[name=dolazak]"), b = fm.querySelector("[name=odlazak]");
    if (a && b) a.addEventListener("change", function () { b.min = a.value; });
    fm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fm.checkValidity()) { fm.reportValidity(); return; }
      var f = new FormData(fm);
      var text = "Dobar dan, zanima me apartman u Apartmanima Bulum (Perna, Pelješac).\nDolazak: " + hrDate(f.get("dolazak")) + "\nOdlazak: " + hrDate(f.get("odlazak")) +
        "\nOdrasli: " + f.get("odrasli") + ", djeca: " + f.get("djeca") + "\nIme: " + f.get("ime");
      if (f.get("telefon")) text += "\nTelefon: " + f.get("telefon");
      if (f.get("poruka")) text += "\nPoruka: " + f.get("poruka");
      if (fm.dataset.mail) { location.href = "mailto:" + fm.dataset.mail + "?subject=" + encodeURIComponent("Upit za apartman") + "&body=" + encodeURIComponent(text); return; }
      var ok = $(".ok", fm), tel = fm.dataset.tel || "";
      if (!ok) return;
      ok.innerHTML = "";
      var p1 = document.createElement("strong"); p1.textContent = "Vaš upit je spreman (kopiran u međuspremnik):";
      var pre = document.createElement("pre"); pre.textContent = text;
      var call = document.createElement("a"); call.className = "btn"; call.href = "tel:+385" + tel.replace(/\s/g, "").replace(/^0/, ""); call.textContent = "Nazovite " + tel;
      ok.appendChild(p1); ok.appendChild(pre); ok.appendChild(call);
      ok.style.display = "block";
      if (navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {});
    });
  });
})();
