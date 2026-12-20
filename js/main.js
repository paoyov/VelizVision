/* ==========================================================
   VelizVisión · Interacciones (JavaScript nativo)
   ========================================================== */
document.documentElement.classList.add('js');

var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var ico = function (paths, extra) {
  return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"' + (extra || '') + '>' + paths + '</svg>';
};

/* ---------- 1. Iconos ---------- */
(function () {
  var prev = document.getElementById('prev');
  var next = document.getElementById('next');
  if (prev) prev.innerHTML = ico('<path d="M15 5l-7 7 7 7"/>');
  if (next) next.innerHTML = ico('<path d="M9 5l7 7-7 7"/>');

  var pillars = [
    '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".6"/>',
    '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M4 14h3v6H5.5A1.5 1.5 0 0 1 4 18.5zM20 14h-3v6h1.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
    '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>'
  ];
  [].forEach.call(document.querySelectorAll('.pillars b'), function (el, i) {
    el.insertAdjacentHTML('afterbegin', ico(pillars[i % pillars.length]));
  });

  [].forEach.call(document.querySelectorAll('.mf-soc svg, .ft .soc svg, .ft .ci svg'), function (el) {
    el.classList.add('ico');
  });
})();

/* ---------- 2. Carrusel ---------- */
(function () {
  var track = document.getElementById('track');
  if (!track) return;
  var dots = document.getElementById('dots');
  var car = track.parentNode;
  var slides = [].slice.call(track.children);
  var index = 0, timer = null, muted = true, visible = true;
  var ON = ico('<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>');
  var OFF = ico('<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>');

  function videos() { return [].slice.call(track.querySelectorAll('video.cv')); }
  function activeVideo() { return slides[index] ? slides[index].querySelector('video.cv') : null; }

  function updateSound() {
    [].forEach.call(car.querySelectorAll('.snd'), function (b) {
      b.innerHTML = muted ? OFF : ON;
      b.setAttribute('aria-label', muted ? 'Activar sonido' : 'Silenciar');
    });
    videos().forEach(function (v) { v.muted = muted; });
  }

  function buildDots() {
    dots.innerHTML = '';
    slides.forEach(function (_, k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Ir a la diapositiva ' + (k + 1));
      b.addEventListener('click', function () { go(k); });
      dots.appendChild(b);
    });
  }

  function play(v) {
    var p = v.play();
    if (p && p.catch) p.catch(function () {
      muted = true;
      updateSound();
      v.muted = true;
      v.play().catch(function () {});
    });
  }

  function schedule() {
    clearTimeout(timer);
    if (reduceMotion || !visible || document.hidden) return;
    var ms = +(slides[index].getAttribute('data-ms') || 7500);
    timer = setTimeout(function () { go(index + 1); }, ms);
  }

  function go(x) {
    var n = slides.length;
    if (!n) return;
    index = (x + n) % n;
    track.style.transform = 'translateX(-' + index * 100 + '%)';
    [].forEach.call(dots.children, function (b, j) {
      b.setAttribute('aria-current', j === index ? 'true' : 'false');
    });
    videos().forEach(function (v) {
      if (slides[index].contains(v)) {
        if (!v.getAttribute('src') && v.getAttribute('data-src')) v.src = v.getAttribute('data-src');
        v.muted = muted;
        try { v.currentTime = 0; } catch (err) {}
        if (visible && !document.hidden && !reduceMotion) play(v);
      } else {
        v.pause();
      }
    });
    schedule();
  }

  videos().forEach(function (v) {
    v.addEventListener('error', function () {
      var s = v.closest('.slide');
      if (!s) return;
      v.style.display = 'none';
      var sound = s.querySelector('.snd');
      if (sound) sound.remove();
      var poster = v.getAttribute('poster');
      if (poster) {
        s.style.backgroundImage = "url('" + poster + "')";
        s.style.backgroundSize = 'cover';
        s.style.backgroundPosition = 'center';
      }
      if (s === slides[index]) schedule();
    });
  });

  car.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.snd');
    if (!b) return;
    muted = !muted;
    updateSound();
    var v = activeVideo();
    if (v && v.paused) play(v);
  });

  var prevBtn = document.getElementById('prev');
  var nextBtn = document.getElementById('next');
  if (prevBtn) prevBtn.addEventListener('click', function () { go(index - 1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { go(index + 1); });

  var startX = 0, startY = 0;
  car.addEventListener('touchstart', function (e) {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });
  car.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - startX;
    var dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
  }, { passive: true });

  function pauseAll() {
    clearTimeout(timer);
    videos().forEach(function (v) { v.pause(); });
  }
  function resume() {
    var v = activeVideo();
    if (v && !reduceMotion) play(v);
    schedule();
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) pauseAll(); else if (visible) resume();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible && !document.hidden) resume(); else pauseAll();
    }, { threshold: 0.15 }).observe(car);
  }

  updateSound();
  buildDots();
  go(0);
})();

/* ---------- 3. Reproductores de sección ---------- */
(function () {
  var players = [].slice.call(document.querySelectorAll('[data-pl]'));
  if (!players.length) return;

  function markMissing(item) {
    item.classList.add('is-missing');
    item.setAttribute('aria-disabled', 'true');
    item.setAttribute('aria-label', item.textContent.trim() + ' (video próximamente)');
  }

  players.forEach(function (pl) {
    var v = pl.querySelector('video');
    var stage = pl.querySelector('.stage');
    var items = [].slice.call(pl.querySelectorAll('.it'));
    if (!v || !items.length) return;
    var current = 0;

    function select(k, autoplay) {
      var item = items[k];
      if (!item || item.classList.contains('is-missing')) return;
      current = k;
      items.forEach(function (x) {
        var on = x === item;
        x.classList.toggle('on', on);
        x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var poster = item.getAttribute('data-poster');
      if (poster) {
        v.poster = poster;
        if (stage) stage.style.backgroundImage = "url('" + poster + "')";
      }
      v.pause();
      v.src = item.getAttribute('data-src');
      v.load();
      if (autoplay) {
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
      }
    }

    v.addEventListener('error', function () {
      markMissing(items[current]);
      pl.classList.add('unavailable');
    });
    v.addEventListener('playing', function () { pl.classList.remove('unavailable'); });
    v.addEventListener('play', function () {
      [].forEach.call(document.querySelectorAll('video'), function (other) {
        if (other !== v && !other.paused) other.pause();
      });
    });
    v.addEventListener('ended', function () {
      for (var k = current + 1; k < items.length; k++) {
        if (!items[k].classList.contains('is-missing')) { select(k, true); return; }
      }
    });

    items.forEach(function (item, k) {
      item.addEventListener('click', function () {
        if (item.classList.contains('is-missing')) return;
        select(k, true);
      });
    });

    if (location.protocol.indexOf('http') === 0 && window.fetch) {
      items.forEach(function (item) {
        fetch(item.getAttribute('data-src'), { method: 'HEAD' }).then(function (res) {
          if (!res.ok) {
            markMissing(item);
            if (item === items[current]) pl.classList.add('unavailable');
          }
        }).catch(function () {});
      });
    }
    select(0, false);
  });
})();

/* ---------- 5. Menú y navegación activa ---------- */
(function () {
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');
  var scrim = document.getElementById('scrim');
  var head = document.querySelector('.site-head');
  if (!burger || !menu || !scrim) return;

  function setMenu(open) {
    menu.classList.toggle('open', open);
    scrim.classList.toggle('on', open);
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }

  burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  scrim.addEventListener('click', function () { setMenu(false); });
  [].forEach.call(menu.querySelectorAll('a'), function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); }
  });
  var wide = window.matchMedia('(min-width:1181px)');
  if (wide.addEventListener) wide.addEventListener('change', function (e) { if (e.matches) setMenu(false); });
  else wide.addListener(function (e) { if (e.matches) setMenu(false); });

  window.addEventListener('scroll', function () {
    if (head) head.classList.toggle('scrolled', window.scrollY > 8);
  }, { passive: true });

  var links = {};
  [].forEach.call(menu.querySelectorAll('ul a[href^="#"]'), function (a) {
    links[a.getAttribute('href').slice(1)] = a;
  });
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        [].forEach.call(menu.querySelectorAll('a'), function (a) { a.classList.remove('act'); });
        var active = links[entry.target.id];
        if (active) active.classList.add('act');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }
})();

/* ---------- 6. Aparición suave y año del footer ---------- */
(function () {
  var year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());

  var items = [].slice.call(document.querySelectorAll('.reveal'));
  if (!items.length) return;
  if (!('IntersectionObserver' in window) || reduceMotion) {
    items.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  items.forEach(function (el, i) {
    if (el.parentNode && el.parentNode.classList.contains('cards')) {
      el.style.transitionDelay = (i % 3) * 70 + 'ms';
    }
    observer.observe(el);
  });
})();
