/* DERMA kozmetički salon, Supetar · demo */
(function () {
  'use strict';
  var d = document;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer: fine)').matches;
  var each = function (sel, fn) { [].forEach.call(d.querySelectorAll(sel), fn); };

  /* 1. zaglavlje koje se smanjuje */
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

  /* 2. naslov u heroju: redovi izlaze ispod maske jedan za drugim (odmah pri učitavanju) */
  var lines = [].slice.call(d.querySelectorAll('[data-anim="line"]'));
  lines.forEach(function (el, i) { el.style.transitionDelay = (150 + i * 160) + 'ms'; });
  requestAnimationFrame(function () { lines.forEach(function (el) { el.classList.add('in'); }); });

  /* 3. otkrivanje pri skrolanju + 4. SVG crtanje linija (data-anim="draw") */
  var els = [].slice.call(d.querySelectorAll('[data-anim]')).filter(function (el) { return el.getAttribute('data-anim') !== 'line'; });
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = el.parentElement ? [].slice.call(el.parentElement.children).filter(function (c) { return c.hasAttribute('data-anim'); }) : [];
        el.style.transitionDelay = Math.min(Math.max(0, sib.indexOf(el)) * 90, 600) + 'ms';
        el.classList.add('in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* 5. brojač godina */
  var counts = d.querySelectorAll('[data-count]');
  if (!reduce && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, to = +el.getAttribute('data-count'), t0 = Date.now();
        co.unobserve(el); el.textContent = '0';
        var iv = setInterval(function () {
          var p = Math.min((Date.now() - t0) / 1600, 1);
          el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
          if (p >= 1) clearInterval(iv);
        }, 40);
      });
    }, { threshold: 0.5 });
    [].forEach.call(counts, function (c) { co.observe(c); });
  }

  /* 6. reflektor koji prati kursor */
  each('[data-spot]', function (s) {
    if (reduce || !fine) return;
    s.addEventListener('pointermove', function (e) {
      var r = s.getBoundingClientRect();
      s.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      s.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* 7. paralaksa skica i logotipa u heroju (rAF, pasivni scroll) */
  var fl = [].slice.call(d.querySelectorAll('[data-float]'));
  if (fl.length && !reduce) {
    var tick = false;
    function par() {
      var y = window.scrollY;
      fl.forEach(function (el) { el.style.transform = 'translate3d(0,' + (y * +el.getAttribute('data-float')) + 'px,0)'; });
      tick = false;
    }
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(par); } }, { passive: true });
  }

  /* 8. nagib i sjaj staklenih kartica, magnetni gumb */
  if (fine && !reduce) {
    each('.tilt', function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.transform = 'perspective(900px) rotateX(' + ((0.5 - y) * 5) + 'deg) rotateY(' + ((x - 0.5) * 7) + 'deg)';
        c.style.setProperty('--cx', x * 100 + '%'); c.style.setProperty('--cy', y * 100 + '%');
      });
      c.addEventListener('pointerleave', function () { c.style.transform = ''; });
    });
    each('.magnet', function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.18) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.28) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  /* 9. harmonika u pitanjima (glatko otvaranje) */
  each('details.qa', function (q) {
    var s = q.querySelector('summary'), a = q.querySelector('.ans');
    if (!s || !a || reduce) return;
    s.addEventListener('click', function (e) {
      e.preventDefault();
      if (q.open) {
        a.animate([{ height: a.offsetHeight + 'px' }, { height: '0px' }], { duration: 300, easing: 'ease' }).onfinish = function () { q.open = false; };
      } else {
        q.open = true;
        a.animate([{ height: '0px' }, { height: a.offsetHeight + 'px' }], { duration: 350, easing: 'ease' });
      }
    });
  });

  /* obrazac -> pripremljeni e-mail */
  each('form.lead-form', function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var mail = f.getAttribute('data-mail'), out = [];
      [].forEach.call(f.querySelectorAll('input,select,textarea'), function (x) { if (x.name && x.value) out.push(x.name + ': ' + x.value); });
      var subj = f.getAttribute('data-subject') || 'Upit';
      if (mail) location.href = 'mailto:' + mail + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(out.join('\n'));
      else location.href = 'tel:+38521631744';
    });
  });
})();
