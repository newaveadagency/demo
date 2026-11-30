/* Barberella Barbershop, Zadar · demo */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer: fine)').matches;

  /* zaglavlje koje se smanjuje */
  var nav = d.querySelector('.nav');
  function onScroll() { if (nav) nav.classList.toggle('small', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* izbornik na mobitelu */
  var burger = d.querySelector('.burger'), menu = d.getElementById('izbornik');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var o = menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
    menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); } });
  }

  /* otkrivanje pri skrolanju (redovi heroja jedan za drugim) */
  var lines = [].slice.call(d.querySelectorAll('[data-anim="line"]'));
  lines.forEach(function (el, i) { el.style.transitionDelay = (120 + i * 140) + 'ms'; });
  function showLines() { lines.forEach(function (el) { el.classList.add('in'); }); }
  if (reduce || !('IntersectionObserver' in window)) showLines();
  else if (lines.length) {
    var lo = new IntersectionObserver(function (en) { if (en.some(function (e) { return e.isIntersecting; })) { showLines(); lo.disconnect(); } });
    lo.observe(lines[0].closest('h1') || lines[0].parentElement);
  }
  var els = [].slice.call(d.querySelectorAll('[data-anim]')).filter(function (el) { return el.getAttribute('data-anim') !== 'line'; });
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = el.parentElement ? [].slice.call(el.parentElement.children).filter(function (c) { return c.hasAttribute('data-anim'); }) : [];
        var delay = Math.max(0, sib.indexOf(el)) * 90;
        el.style.transitionDelay = Math.min(delay, 600) + 'ms';
        el.classList.add('in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* brojači */
  var counts = d.querySelectorAll('[data-count]');
  if (!reduce && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, to = +el.getAttribute('data-count'), t0 = Date.now();
        co.unobserve(el); el.textContent = '0';
        var iv = setInterval(function () {
          var p = Math.min((Date.now() - t0) / 1300, 1);
          el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
          if (p >= 1) clearInterval(iv);
        }, 40);
      });
    }, { threshold: 0.5 });
    [].forEach.call(counts, function (c) { co.observe(c); });
  }

  /* reflektor (topla lampa) koji prati kursor */
  [].forEach.call(d.querySelectorAll('[data-spot]'), function (s) {
    if (reduce || !fine) return;
    s.addEventListener('pointermove', function (e) {
      var r = s.getBoundingClientRect();
      s.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      s.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* paralaksa fotografije u heroju */
  var px = d.querySelector('[data-parallax]');
  if (px && !reduce) {
    var tick = false;
    function par() {
      var r = px.parentElement.getBoundingClientRect();
      var y = Math.max(-60, Math.min(60, -r.top * 0.12));
      px.style.transform = 'translate3d(0,' + (y - 30) + 'px,0)';
      tick = false;
    }
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(par); } }, { passive: true });
    par();
  }

  /* nagib kartica i sjaj */
  if (fine && !reduce) {
    [].forEach.call(d.querySelectorAll('.tilt'), function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.transform = 'perspective(800px) rotateX(' + ((0.5 - y) * 6) + 'deg) rotateY(' + ((x - 0.5) * 8) + 'deg)';
        c.style.setProperty('--cx', x * 100 + '%'); c.style.setProperty('--cy', y * 100 + '%');
      });
      c.addEventListener('pointerleave', function () { c.style.transform = ''; });
    });
    /* magnetni gumb */
    [].forEach.call(d.querySelectorAll('.magnet'), function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.18) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.28) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  /* radno vrijeme uživo (Europe/Zagreb) */
  var H = { 1: [14, 20], 2: [8, 15], 3: [14, 20], 4: [14, 20], 5: [8, 15] };
  var DN = ['nedjelja', 'ponedjeljak', 'utorak', 'srijeda', 'četvrtak', 'petak', 'subota'];
  function zg() {
    try {
      var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Zagreb', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
      var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
      return { dow: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday), h: (+o.hour % 24) + (+o.minute) / 60 };
    } catch (e) { var n = new Date(); return { dow: n.getDay(), h: n.getHours() + n.getMinutes() / 60 }; }
  }
  var now = zg();
  [].forEach.call(d.querySelectorAll('[data-dow]'), function (el) { if (+el.getAttribute('data-dow') === now.dow) el.classList.add('today'); });
  var st = d.querySelector('[data-status]');
  if (st) {
    var t = st.querySelector('.st-txt'), h = H[now.dow], txt;
    if (h && now.h >= h[0] && now.h < h[1]) { st.classList.add('open'); txt = '<b>Sada radimo</b> · danas do ' + h[1] + ':00'; }
    else {
      var k = now.dow, add = 0;
      if (h && now.h < h[0]) { txt = '<b>Zatvoreno</b> · danas otvaramo u ' + h[0] + ':00'; }
      else {
        do { k = (k + 1) % 7; add++; } while (!H[k] && add < 8);
        txt = '<b>Zatvoreno</b> · otvaramo ' + (add === 1 ? 'sutra' : DN[k]) + ' u ' + H[k][0] + ':00';
      }
    }
    if (t) t.innerHTML = txt;
  }

  /* obrazac -> pripremljeni e-mail */
  [].forEach.call(d.querySelectorAll('form.lead-form'), function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var mail = f.getAttribute('data-mail'), lines = [];
      [].forEach.call(f.querySelectorAll('input,select,textarea'), function (x) { if (x.name && x.value) lines.push(x.name + ': ' + x.value); });
      var subj = f.getAttribute('data-subject') || 'Upit';
      if (mail) location.href = 'mailto:' + mail + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(lines.join('\n'));
      else location.href = 'tel:+385955345335';
    });
  });

  /* kalkulator na cjeniku */
  var boxes = d.querySelectorAll('.prow input[type=checkbox]');
  if (boxes.length) {
    var tot = d.querySelector('[data-total]'), list = d.querySelector('[data-list]'), dur = d.querySelector('[data-dur]');
    function calc() {
      var s = 0, m = 0, li = '';
      [].forEach.call(boxes, function (b) {
        if (b.checked) { s += +b.getAttribute('data-price'); m += +b.getAttribute('data-min'); li += '<li>' + b.getAttribute('data-name') + ' · ' + b.getAttribute('data-price') + ' €</li>'; }
      });
      tot.textContent = s + ' €';
      list.innerHTML = li || '<li>Označite usluge s popisa.</li>';
      dur.textContent = 'Okvirno trajanje: ' + m + ' min';
    }
    [].forEach.call(boxes, function (b) { b.addEventListener('change', calc); });
  }
})();
