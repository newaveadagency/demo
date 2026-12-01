/* Fitness centar Dynamic Opatija – interakcije */
(function () {
  'use strict';
  window.DYN_OK = true;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  /* 1. Naslov: redovi izlaze ispod maske pri učitavanju (bez IntersectionObservera, zbog Safarija) */
  function heroIn() {
    document.querySelectorAll('.hh [data-anim]').forEach(function (el) { el.classList.add('in'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { requestAnimationFrame(heroIn); });
  else requestAnimationFrame(heroIn);

  /* 2. Otkrivanje pri skrolanju (fade-up, clip-path na fotografijama, crtanje SVG linije) */
  var items = [].slice.call(document.querySelectorAll('[data-anim]')).filter(function (el) { return !el.closest('.hh'); });
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        if (e.isIntersecting) {
          var el = e.target;
          var sibs = el.parentElement ? [].indexOf.call(el.parentElement.children, el) : 0;
          el.style.transitionDelay = Math.min(sibs, 5) * 70 + 'ms';
          el.classList.add('in');
          io.unobserve(el);
          if (el.hasAttribute('data-count') || el.querySelector('[data-count]')) count(el);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* 3. Brojači */
  function fmt(v, dec, suf) { return (dec ? v.toFixed(dec).replace('.', ',') : Math.round(v)) + (suf || ''); }
  function count(scope) {
    var els = scope.matches && scope.matches('[data-count]') ? [scope] : scope.querySelectorAll('[data-count]');
    [].forEach.call(els, function (el) {
      var to = parseFloat(el.getAttribute('data-count')), dec = +(el.getAttribute('data-dec') || 0), suf = el.getAttribute('data-suf') || '';
      var t0 = null, dur = 1400;
      function step(t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / dur, 1), k = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(to * k, dec, suf);
        if (p < 1) requestAnimationFrame(step); else el.textContent = fmt(to, dec, suf);
      }
      requestAnimationFrame(step);
    });
  }

  /* 4. Zaglavlje se smanjuje + 5. paralaksa fotografija */
  var nav = document.querySelector('.nav');
  var par = [].slice.call(document.querySelectorAll('[data-parallax]'));
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.pageYOffset;
      if (nav) nav.classList.toggle('small', y > 40);
      if (!reduce) par.forEach(function (img) {
        var r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        var p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        img.style.transform = 'translate3d(0,' + (p * -9 - 6).toFixed(2) + '%,0)';
      });
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 6. Magnetni gumb i 7. nagib kartica (samo miš) */
  var fine = window.matchMedia && window.matchMedia('(pointer:fine)').matches;
  if (fine && !reduce) {
    document.querySelectorAll('[data-magnet]').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1) + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
    document.querySelectorAll('[data-tilt]').forEach(function (c) {
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = 'perspective(800px) rotateX(' + (-y * 6).toFixed(2) + 'deg) rotateY(' + (x * 7).toFixed(2) + 'deg)';
      });
      c.addEventListener('mouseleave', function () { c.style.transform = ''; });
    });
  }

  /* 8. Radno vrijeme uživo (Europe/Zagreb) */
  var H = { 1: [8, 22], 2: [8, 22], 3: [8, 22], 4: [8, 22], 5: [8, 22], 6: [9, 19], 0: [17, 21] };
  var DN = ['nedjelju', 'ponedjeljak', 'utorak', 'srijedu', 'četvrtak', 'petak', 'subotu'];
  function zg() {
    try {
      var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Zagreb', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
      return { d: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday), h: (+o.hour % 24) + (+o.minute) / 60 };
    } catch (e) { var n = new Date(); return { d: n.getDay(), h: n.getHours() + n.getMinutes() / 60 }; }
  }
  var now = zg();
  document.querySelectorAll('[data-hours] tr').forEach(function (tr) { if (+tr.getAttribute('data-d') === now.d) tr.classList.add('today'); });
  document.querySelectorAll('[data-open]').forEach(function (el) {
    var t = H[now.d], s = el.querySelector('span');
    if (now.h >= t[0] && now.h < t[1]) { el.classList.add('yes'); s.textContent = 'Sada otvoreno · do ' + t[1] + ':00'; }
    else {
      var d = now.d, label;
      if (now.h < t[0]) label = 'danas u ' + pad(t[0]);
      else { d = (d + 1) % 7; label = (d === (now.d + 1) % 7 ? 'sutra' : DN[d]) + ' u ' + pad(H[d][0]); }
      s.textContent = 'Zatvoreno · otvaramo ' + label;
    }
  });
  function pad(h) { return (h < 10 ? '0' : '') + h + ':00'; }

  /* 9. Obrazac: pripremljeni e-mail (ili poziv dok nema e-maila) */
  document.querySelectorAll('form.lead-form').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var lines = [];
      [].forEach.call(f.elements, function (el) { if (el.name && el.value) lines.push(el.name + ': ' + el.value); });
      var body = 'Pozdrav,\n\n' + lines.join('\n') + '\n\nHvala!';
      var mail = f.getAttribute('data-mail');
      var hint = f.querySelector('[data-hint]');
      if (mail) {
        location.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Upit – Fitness centar Dynamic') + '&body=' + encodeURIComponent(body);
      } else {
        if (hint) hint.textContent = 'E-mail adresa još nije objavljena. Nazovite nas na 091 936 7986 i recite što vas zanima.';
        location.href = 'tel:+385919367986';
      }
    });
  });
})();
