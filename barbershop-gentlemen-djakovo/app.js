/* Barbershop Gentlemen, Đakovo — interakcije i animacije (bez vanjskih skripti) */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Hero: redovi naslova izlaze ispod maske odmah pri učitavanju (bez IntersectionObservera, radi Safarija) */
  var hero = document.querySelector('.hero');
  if (hero) {
    var go = function () { hero.classList.add('go'); hero.querySelectorAll('[data-anim]').forEach(function (el) { el.classList.add('in'); }); };
    if (reduce) go(); else requestAnimationFrame(function () { setTimeout(go, 60); });
  }

  /* 2. Otkrivanje pri skrolanju (fade-up, clip-path, crtanje SVG-a) */
  var items = [].slice.call(document.querySelectorAll('[data-anim]')).filter(function (el) { return !(hero && hero.contains(el)); });
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
    setTimeout(function () { items.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add('in'); }); }, 1200);
  }

  /* 3. Zaglavlje se smanjuje pri skrolanju */
  var nav = document.querySelector('.nav');
  var par = document.querySelector('[data-par]');
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || window.pageYOffset;
      if (nav) nav.classList.toggle('small', y > 40);
      /* 4. Paralaksa fotografije u heroju */
      if (par && !reduce && y < 1200) par.style.transform = 'translateY(' + (y * 0.08).toFixed(1) + 'px) scale(1.08)';
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 5. Izbornik na mobitelu */
  var burger = document.querySelector('.burger'), menu = document.getElementById('izbornik');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); } });
  }

  /* 6. Brojači */
  function count(el) {
    var to = parseFloat(el.getAttribute('data-count')), t0 = null, dur = 1200;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), v = to * (1 - Math.pow(1 - p, 3));
      el.textContent = Math.round(v);
      if (p < 1) requestAnimationFrame(step); else el.textContent = to;
    }
    requestAnimationFrame(step);
    setTimeout(function () { el.textContent = to; }, dur + 400);
  }
  var counters = document.querySelectorAll('[data-count]');
  if (!reduce && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { count(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.5 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  /* 7. Duljina linija za SVG crtanje */
  document.querySelectorAll('.draw path, .draw line, .draw circle').forEach(function (p) {
    try { if (p.getTotalLength) p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 1); } catch (e) {}
  });

  /* 8. Radno vrijeme uživo (Europe/Zagreb) */
  function zagrebNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Zagreb', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      var map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return { d: map[o.weekday], h: parseInt(o.hour, 10) % 24 + parseInt(o.minute, 10) / 60 };
    } catch (e) { var n = new Date(); return { d: n.getDay(), h: n.getHours() + n.getMinutes() / 60 }; }
  }
  var dayNames = ['u nedjelju', 'u ponedjeljak', 'u utorak', 'u srijedu', 'u četvrtak', 'u petak', 'u subotu'];
  document.querySelectorAll('[data-hours]').forEach(function (box) {
    var days = {};
    box.getAttribute('data-hours').split(';').forEach(function (part) {
      var a = part.split(':'), t = a[1].split('-');
      days[+a[0]] = [parseFloat(t[0]), parseFloat(t[1])];
    });
    var now = zagrebNow(), st = box.querySelector('[data-open]'), today = days[now.d];
    if (st) {
      if (today && now.h >= today[0] && now.h < today[1]) {
        st.textContent = 'Sada radi · do ' + today[1] + ' h'; st.classList.add('open');
      } else {
        var label = 'Zatvoreno';
        for (var i = 0; i < 8; i++) {
          var d = (now.d + i) % 7, t = days[d];
          if (t && (i > 0 || now.h < t[0])) { label += ' · otvara ' + (i === 0 ? 'danas' : i === 1 ? 'sutra' : dayNames[d]) + ' u ' + t[0] + ' h'; break; }
        }
        st.textContent = label; st.classList.add('closed');
      }
    }
    var lis = box.querySelectorAll('.hrs li'), idx = now.d === 0 ? 6 : now.d - 1;
    if (lis[idx]) lis[idx].classList.add('today');
  });

  /* 9. Obrazac: slaže pripremljeni e-mail (mailto) */
  document.querySelectorAll('form.lead-form').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var mail = f.getAttribute('data-mail');
      var lines = [];
      f.querySelectorAll('input, select, textarea').forEach(function (el) { if (el.value) lines.push(el.name + ': ' + el.value); });
      if (!mail) { location.href = 'tel:+385955552124'; return; }
      location.href = 'mailto:' + mail + '?subject=' + encodeURIComponent(f.getAttribute('data-subject') || 'Upit') + '&body=' + encodeURIComponent(lines.join('\n') + '\n');
    });
  });

  /* 10. Magnetni gumbi (samo miš) */
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.hero .btn, .more .btn').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1) + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }
})();
