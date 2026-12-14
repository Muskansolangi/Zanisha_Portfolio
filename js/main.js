/* ==========================================================================
   main.js — interface logic: project filter, project viewer, skills,
   services hover image, contact form (mailto), scroll progress, contact glow.
   ========================================================================== */
(function () {
  'use strict';

  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fineMQ = window.matchMedia('(hover: hover) and (pointer: fine)');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Failsafe: never leave content hidden ---------- */
  function failsafe() {
    if (!window.gsap || !window.ScrollTrigger) {
      document.documentElement.classList.remove('js-motion');
    }
    window.setTimeout(function () {
      var root = document.documentElement;
      if (root.classList.contains('js-motion') && !root.classList.contains('motion-ready')) {
        root.classList.remove('js-motion');
      }
    }, 2500);
  }

  /* ---------- Scroll progress ---------- */
  function progress() {
    var bar = $('.progress__bar');
    if (!bar) return;
    var ticking = false;
    function update() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? window.pageYOffset / max : 0;
      bar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, p)).toFixed(4) + ')';
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  /* ---------- Project data ---------- */
  var PROJECTS = [];
  try { PROJECTS = JSON.parse($('#project-data').textContent); } catch (e) { PROJECTS = []; }
  function indexOfProject(id) {
    for (var i = 0; i < PROJECTS.length; i++) if (PROJECTS[i].id === id) return i;
    return -1;
  }

  /* ---------- Filters ---------- */
  function filters() {
    var buttons = $$('.filter');
    var grid = $('[data-archive]');
    var status = $('[data-filter-status]');
    if (!grid) return;
    var tiles = $$('.tile', grid);

    function apply(key, btn) {
      buttons.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });

      var g = window.gsap, F = window.Flip;
      var animate = g && F && !reduceMQ.matches;
      var state = animate ? F.getState(tiles) : null;

      var shown = 0;
      tiles.forEach(function (t) {
        var cats = (t.getAttribute('data-cats') || '').split(' ');
        var isNote = t.classList.contains('tile--note');
        var match = key === 'all' ? true : (!isNote && cats.indexOf(key) !== -1);
        t.classList.toggle('is-gone', !match);
        if (match && !isNote) shown++;
      });
      grid.classList.toggle('is-filtered', key !== 'all');

      if (animate) {
        // Tiles that had not scrolled into view yet must be visible now
        g.set(tiles.filter(function (t) { return !t.classList.contains('is-gone'); }), { opacity: 1, y: 0 });
        F.from(state, {
          duration: 0.9, ease: 'expo.inOut', absolute: true,
          stagger: 0.03,
          onEnter: function (els) { return g.fromTo(els, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'expo.out', delay: 0.2 }); },
          onLeave: function (els) { return g.to(els, { opacity: 0, scale: 0.85, duration: 0.4 }); },
          onComplete: function () {
            g.set(tiles, { clearProps: 'transform,translate,rotate,scale,position,top,left,width,height' });
            if (window.ScrollTrigger) window.ScrollTrigger.refresh();
          }
        });
      } else if (window.ScrollTrigger) {
        window.ScrollTrigger.refresh();
      }
      if (status) status.textContent = 'Showing ' + shown + ' project' + (shown === 1 ? '' : 's') + (key === 'all' ? '' : ' in ' + btn.textContent.replace(/\d+\s*$/, '').trim());
    }

    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.classList.contains('is-active')) return;
        apply(b.getAttribute('data-filter'), b);
      });
    });
  }

  /* ---------- Project viewer ---------- */
  function viewer() {
    var box = $('.viewer');
    if (!box) return;
    var img = $('.viewer__img', box);
    var num = $('.viewer__num', box), title = $('.viewer__title', box), sub = $('.viewer__sub', box);
    var cat = $('.viewer__cat', box), desc = $('.viewer__desc', box), counter = $('.viewer__counter', box);
    var thumbs = $('.viewer__thumbs', box);
    var prev = $('[data-viewer-prev]', box), next = $('[data-viewer-next]', box);
    var closeBtn = $('[data-viewer-close-btn]', box);
    var pIndex = 0, iIndex = 0, lastFocus = null, open = false;

    function showImage(i, dir) {
      var p = PROJECTS[pIndex];
      var n = p.images.length;
      iIndex = (i + n) % n;
      var im = p.images[iIndex];
      var g = window.gsap;
      var swap = function () {
        img.src = im.src; img.alt = im.alt; img.width = im.w; img.height = im.h;
        if (g && !reduceMQ.matches) g.fromTo(img, { opacity: 0, x: (dir || 0) * 40 }, { opacity: 1, x: 0, duration: 0.6, ease: 'expo.out' });
      };
      if (g && !reduceMQ.matches && img.getAttribute('src')) {
        g.to(img, { opacity: 0, x: -(dir || 0) * 40, duration: 0.2, onComplete: swap });
      } else { swap(); }
      var multi = n > 1;
      prev.hidden = !multi; next.hidden = !multi;
      counter.textContent = multi ? (iIndex + 1) + ' / ' + n : '';
      $$('button', thumbs).forEach(function (b, k) { b.setAttribute('aria-current', k === iIndex ? 'true' : 'false'); });
    }

    function render(pi) {
      pIndex = (pi + PROJECTS.length) % PROJECTS.length;
      var p = PROJECTS[pIndex];
      num.textContent = 'N°' + p.num + ' / ' + (PROJECTS.length < 10 ? '0' : '') + PROJECTS.length;
      title.textContent = p.title;
      sub.textContent = p.sub;
      cat.textContent = p.cat;
      desc.textContent = p.desc;
      thumbs.innerHTML = '';
      if (p.images.length > 1) {
        p.images.forEach(function (im, k) {
          var b = document.createElement('button');
          b.type = 'button';
          b.setAttribute('aria-label', 'Show image ' + (k + 1) + ' of ' + p.images.length);
          var t = document.createElement('img');
          t.src = im.src; t.alt = ''; t.loading = 'lazy';
          b.appendChild(t);
          b.addEventListener('click', function () { showImage(k, k > iIndex ? 1 : -1); });
          thumbs.appendChild(b);
        });
      }
      img.removeAttribute('src');
      showImage(0, 0);
    }

    function openViewer(id, trigger) {
      var i = indexOfProject(id);
      if (i < 0) return;
      lastFocus = trigger || document.activeElement;
      render(i);
      box.hidden = false;
      open = true;
      document.body.classList.add('is-locked');
      var g = window.gsap;
      if (g && !reduceMQ.matches) {
        g.fromTo(box, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'expo.inOut' });
        g.fromTo($$('.viewer__info > *', box), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.05, delay: 0.35 });
      }
      window.setTimeout(function () { closeBtn.focus(); }, 50);
    }

    function closeViewer() {
      if (!open) return;
      open = false;
      var done = function () {
        box.hidden = true;
        box.style.clipPath = '';
        document.body.classList.remove('is-locked');
        if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
        if (window.ZSCursor) window.ZSCursor.refresh(null);
      };
      var g = window.gsap;
      if (g && !reduceMQ.matches) g.to(box, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.6, ease: 'expo.inOut', onComplete: done });
      else done();
    }

    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-open]');
      if (t) { e.preventDefault(); openViewer(t.getAttribute('data-open'), t); }
    });
    $('[data-viewer-close]', box).addEventListener('click', closeViewer);
    closeBtn.addEventListener('click', closeViewer);
    prev.addEventListener('click', function () { showImage(iIndex - 1, -1); });
    next.addEventListener('click', function () { showImage(iIndex + 1, 1); });
    $$('[data-viewer-project]', box).forEach(function (b) {
      b.addEventListener('click', function () { render(pIndex + parseInt(b.getAttribute('data-viewer-project'), 10)); });
    });

    document.addEventListener('keydown', function (e) {
      if (!open) return;
      if (e.key === 'Escape') { e.preventDefault(); closeViewer(); return; }
      if (e.key === 'ArrowRight' && PROJECTS[pIndex].images.length > 1) showImage(iIndex + 1, 1);
      if (e.key === 'ArrowLeft' && PROJECTS[pIndex].images.length > 1) showImage(iIndex - 1, -1);
      if (e.key === 'Tab') {
        var f = $$('button, a[href]', box).filter(function (el) { return !el.hidden && el.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // Swipe between images on touch
    var sx = null;
    var stage = $('.viewer__stage', box);
    stage.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      sx = null;
      if (Math.abs(dx) < 50 || PROJECTS[pIndex].images.length < 2) return;
      showImage(iIndex + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  /* ---------- Skills ---------- */
  function skills() {
    var data = [];
    try { data = JSON.parse($('#skills-data').textContent); } catch (e) { return; }
    var byKey = {};
    data.forEach(function (d) { byKey[d.k] = d; });
    var nameEl = $('[data-skill-name]'), descEl = $('[data-skill-desc]');
    var seenEl = $('[data-skill-seen]'), thumbsEl = $('[data-skill-thumbs]');
    var detail = $('.skills__detail');
    var buttons = $$('.skill');
    var current = buttons[0] ? buttons[0].getAttribute('data-skill') : null;

    function show(btn) {
      var k = btn.getAttribute('data-skill');
      if (k === current) return;
      current = k;
      var d = byKey[k];
      buttons.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var write = function () {
        nameEl.textContent = d.name; descEl.textContent = d.desc;
        seenEl.textContent = d.seen; thumbsEl.innerHTML = d.thumbs;
      };
      var g = window.gsap;
      if (g && !reduceMQ.matches) {
        g.to(detail.children, {
          opacity: 0, y: -10, duration: 0.18, stagger: 0.02, overwrite: true,
          onComplete: function () {
            write();
            g.fromTo(detail.children, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, ease: 'expo.out', stagger: 0.04 });
          }
        });
      } else { write(); }
    }
    buttons.forEach(function (b) {
      b.addEventListener('click', function () { show(b); });
      b.addEventListener('focus', function () { show(b); });
      b.addEventListener('mouseenter', function () { if (fineMQ.matches) show(b); });
    });
  }

  /* ---------- Services: image follows the pointer ---------- */
  function services() {
    var list = $('[data-services]');
    var float = $('.services__float');
    if (!list || !float) return;
    var img = $('img', float);
    var x = 0, y = 0, cx = 0, cy = 0, raf = null, on = false;

    function loop() {
      cx += (x - cx) * 0.15; cy += (y - cy) * 0.15;
      float.style.left = (cx - float.offsetWidth / 2) + 'px';
      float.style.top = (cy - float.offsetHeight / 2) + 'px';
      raf = on || Math.abs(x - cx) > 0.5 ? requestAnimationFrame(loop) : null;
    }
    list.addEventListener('pointermove', function (e) {
      if (!fineMQ.matches) return;
      x = e.clientX; y = e.clientY;
      if (!on) { cx = x; cy = y; }
      if (!raf) raf = requestAnimationFrame(loop);
    });
    $$('.service', list).forEach(function (s) {
      s.addEventListener('pointerenter', function () {
        if (!fineMQ.matches) return;
        var src = s.getAttribute('data-img');
        if (img.getAttribute('src') !== src) img.setAttribute('src', src);
        on = true; float.classList.add('is-on');
      });
    });
    list.addEventListener('pointerleave', function () { on = false; float.classList.remove('is-on'); });
  }

  /* ---------- Contact glow follows the pointer ---------- */
  function glow() {
    var section = $('.contact'), g = $('.contact__glow');
    if (!section || !g || !window.gsap || reduceMQ.matches) return;
    var qx = window.gsap.quickTo(g, 'x', { duration: 1.6, ease: 'power3.out' });
    var qy = window.gsap.quickTo(g, 'y', { duration: 1.6, ease: 'power3.out' });
    section.addEventListener('pointermove', function (e) {
      if (!fineMQ.matches) return;
      var r = section.getBoundingClientRect();
      qx((e.clientX - r.left - r.width / 2) * 0.35);
      qy((e.clientY - r.top - r.height * 0.4) * 0.35);
    });
  }

  /* ---------- Contact form (mailto fallback, no backend) ---------- */
  function form() {
    var f = $('[data-contact-form]');
    if (!f) return;
    var status = $('.form__status', f);
    var TO = 'zanishasolangi@gmail.com';
    var rules = {
      name: function (v) { return v.length >= 2 ? '' : 'Please enter your name.'; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Please enter a valid email address.'; },
      subject: function (v) { return v.length >= 3 ? '' : 'Add a short subject (3+ characters).'; },
      message: function (v) { return v.length >= 10 ? '' : 'Your message needs at least 10 characters.'; }
    };

    function check(field) {
      var msg = rules[field.name](field.value.trim());
      var err = document.getElementById(field.id + '-err');
      field.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg) field.setAttribute('aria-describedby', field.id + '-err'); else field.removeAttribute('aria-describedby');
      if (err) err.textContent = msg;
      return !msg;
    }

    $$('input, textarea', f).forEach(function (el) {
      el.addEventListener('blur', function () { if (el.value) check(el); });
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') check(el); });
    });

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var fields = $$('input, textarea', f);
      var bad = fields.filter(function (el) { return !check(el); });
      status.classList.remove('is-ok');
      if (bad.length) {
        status.textContent = 'Please fix the highlighted field' + (bad.length > 1 ? 's' : '') + '.';
        bad[0].focus();
        return;
      }
      var v = {};
      fields.forEach(function (el) { v[el.name] = el.value.trim(); });
      var body = v.message + '\n\n— ' + v.name + ' (' + v.email + ')';
      var href = 'mailto:' + TO + '?subject=' + encodeURIComponent(v.subject) + '&body=' + encodeURIComponent(body);
      window.location.href = href;
      status.classList.add('is-ok');
      status.innerHTML = '';
      status.appendChild(document.createTextNode('Your email app should now open with the message ready to send. Nothing opened? Write to '));
      var a = document.createElement('a'); a.href = 'mailto:' + TO; a.textContent = TO;
      status.appendChild(a);
      status.appendChild(document.createTextNode(' directly.'));
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    failsafe();
    progress();
    filters();
    viewer();
    skills();
    services();
    glow();
    form();
  });
})();
