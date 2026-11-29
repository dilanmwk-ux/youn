(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var doc = document.documentElement;

  var sweep = null; /* diisi di bawah: menampilkan bagian yang terlewat lompatan gulir */

  /* Header: garis kemajuan gulir dan bayangan setelah halaman digulir */
  var head = document.querySelector('.site-head');
  if (head) {
    var ticking = false;
    var update = function () {
      ticking = false;
      var y = window.pageYOffset || doc.scrollTop || 0;
      var max = doc.scrollHeight - window.innerHeight;
      head.classList.toggle('stuck', y > 8);
      if (sweep) sweep();
      if (!reduce) head.style.setProperty('--p', max > 0 ? Math.min(1, y / max).toFixed(4) : '0');
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* Bagian bawah muncul saat masuk layar; yang masuk bersamaan muncul berurutan */
  if (reduce || !('IntersectionObserver' in window)) return;
  var sel = [
    '.sec .sec-h > *', '.sec .st', '.sec .fc', '.sec .use-card',
    '.sec .privacy-note', '.sec .fq', '.sec .cta-band',
    /* docs */
    '.page > h2', '.page > h3', '.page > .tw', '.page > pre', '.page > .docs-key',
    /* login: ringkasan pengelola */
    '#db .cd', '#db h2'
  ].join(',');
  var items = Array.prototype.slice.call(document.querySelectorAll(sel));
  if (!items.length) return;

  doc.classList.add('mo');
  var io = new IntersectionObserver(function (entries) {
    var k = 0;
    entries.forEach(function (e) {
      var el = e.target;
      /* sudah terlewat (misal lompat ke #faq): tampilkan langsung tanpa menunggu */
      if (!e.isIntersecting) {
        if (e.boundingClientRect.top < 0) { el.classList.remove('rv'); el.classList.add('in'); io.unobserve(el); }
        return;
      }
      el.style.setProperty('--i', Math.min(k++, 5));
      el.classList.add('in');
      io.unobserve(el);
      /* setelah selesai muncul, lepas kelas awal supaya efek hover tidak ikut tertunda */
      el.addEventListener('transitionend', function done(ev) {
        if (ev.target !== el || ev.propertyName !== 'opacity') return;
        el.classList.remove('rv');
        el.removeEventListener('transitionend', done);
      });
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  items.forEach(function (el) { el.classList.add('rv'); io.observe(el); });

  sweep = function () {
    items.forEach(function (el) {
      if (el.classList.contains('in')) return;
      if (el.getBoundingClientRect().bottom < 0) { el.classList.remove('rv'); el.classList.add('in'); io.unobserve(el); }
    });
  };
})();
