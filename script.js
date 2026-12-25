(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- greeting, clock, weather (Asia/Kolkata) ---------- */
  var TZ = 'Asia/Kolkata';
  function hourNow() { return +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: TZ }).format(new Date()) % 24; }
  function tick() {
    var h = hourNow();
    $('#greeting').textContent = h < 5 ? 'Up late' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : h < 21 ? 'Good evening' : 'Good night';
    $('#clock').textContent = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: TZ }).format(new Date());
  }
  tick(); setInterval(tick, 30000);

  var WX_KEY = 'wx-raghunathpur-v1';
  function showWx(t) { if (t != null) $('#weather').textContent = ' · ' + Math.round(t) + '°C'; }
  try {
    var cached = JSON.parse(localStorage.getItem(WX_KEY) || 'null');
    if (cached && Date.now() - cached.at < 30 * 60 * 1000) { showWx(cached.t); }
    else if (window.fetch) {
      fetch('https://api.open-meteo.com/v1/forecast?latitude=23.55&longitude=86.68&current=temperature_2m&timezone=Asia%2FKolkata')
        .then(function (r) { return r.json(); })
        .then(function (d) {
          var t = d && d.current && d.current.temperature_2m;
          if (typeof t === 'number') { showWx(t); localStorage.setItem(WX_KEY, JSON.stringify({ t: t, at: Date.now() })); }
        }).catch(function () {});
    }
  } catch (e) {}

  /* ---------- progress bar ---------- */
  var bar = $('#progress');
  function onScroll() {
    var h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- logos: logos/<slug>.(svg|png|webp|jpg|jpeg) else name ---------- */
  var exts = ['svg', 'png', 'webp', 'jpg', 'jpeg'];
  $$('.logo').forEach(function (el) {
    var slug = el.getAttribute('data-slug'), name = el.getAttribute('data-name');
    el.textContent = name;
    if (location.protocol === 'file:') return;
    (function tryExt(i) {
      if (i >= exts.length) return;
      var img = new Image();
      img.onload = function () { el.textContent = ''; img.alt = name; el.appendChild(img); };
      img.onerror = function () { tryExt(i + 1); };
      img.src = 'logos/' + slug + '.' + exts[i];
    })(0);
  });

  /* ---------- reveal + count-up ---------- */
  function fmt(n, el) {
    var dec = +el.getAttribute('data-dec') || 0;
    var s = n.toFixed(dec);
    return el.getAttribute('data-sep') ? Number(s).toLocaleString('en-IN') : s;
  }
  function count(el) {
    var to = parseFloat(el.getAttribute('data-to'));
    if (reduce) { el.textContent = fmt(to, el); return; }
    var t0 = performance.now(), dur = 1200;
    (function step(t) {
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(to * e, el);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  var siblingsIdx = new Map();
  $$('.reveal').forEach(function (el, i) { el.style.setProperty('--d', ((i % 4) * 0.07) + 's'); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        $$('.count', e.target).forEach(count);
        io.unobserve(e.target);
      });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- cursor glow on tiles and panels ---------- */
  if (!reduce) {
    $$('.tile,.panel').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- WhatsApp links: address is built only on a click, so scrapers don't find it in the page ---------- */
  var chatCode = [61,59,56,63,62,61,64,62,61,64,56,64];
  $$('a[data-chat]').forEach(function (a) {
    var idle = a.getAttribute('href');
    function build() {
      var n = chatCode.slice().reverse().map(function (c) { return String.fromCharCode(c - 7); }).join('');
      a.href = 'https://wa.me/' + n + '?text=' + encodeURIComponent(a.getAttribute('data-chat'));
      setTimeout(function () { a.setAttribute('href', idle); }, 0);
    }
    a.addEventListener('click', build);
    a.addEventListener('auxclick', build);
  });

})();
