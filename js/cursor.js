/* ==========================================================================
   cursor.js — custom cursor + magnetic buttons.
   Active only for a fine pointer that can hover (mouse / trackpad).
   Touch devices keep their native behaviour untouched.
   ========================================================================== */
(function () {
  'use strict';

  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var LABELS = { view: 'View', explore: 'Explore', drag: 'Drag', write: 'Write' };

  var el, dot, ring, label;
  var mouse = { x: -100, y: -100 };
  var pos = { x: -100, y: -100 };
  var raf = null;
  var active = false;
  var magnets = [];

  function loop() {
    var k = reduce.matches ? 1 : 0.18;
    pos.x += (mouse.x - pos.x) * k;
    pos.y += (mouse.y - pos.y) * k;
    dot.style.transform = 'translate3d(' + mouse.x + 'px,' + mouse.y + 'px,0) rotate(45deg)';
    ring.style.transform = 'translate3d(' + pos.x + 'px,' + pos.y + 'px,0)';
    if (Math.abs(mouse.x - pos.x) > 0.1 || Math.abs(mouse.y - pos.y) > 0.1) {
      raf = requestAnimationFrame(loop);
    } else {
      raf = null;
    }
  }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }

  function onMove(e) {
    mouse.x = e.clientX; mouse.y = e.clientY;
    el.classList.remove('is-hidden');
    kick();
  }

  function setState(target) {
    el.classList.remove('is-link', 'is-label', 'is-text');
    if (!target || !target.closest) return;
    var tagged = target.closest('[data-cursor]');
    if (tagged) {
      label.textContent = LABELS[tagged.getAttribute('data-cursor')] || '';
      el.classList.add('is-label');
      return;
    }
    if (target.closest('input, textarea')) { el.classList.add('is-text'); return; }
    if (target.closest('a, button, [tabindex="0"], label, .service')) el.classList.add('is-link');
  }

  function onOver(e) { setState(e.target); }
  function onDown() { el.classList.add('is-down'); }
  function onUp() { el.classList.remove('is-down'); }
  function onLeave() { el.classList.add('is-hidden'); }

  /* ---- Magnetic elements ---- */
  function magnetMove(e) {
    var m = e.currentTarget;
    var r = m.getBoundingClientRect();
    var x = (e.clientX - (r.left + r.width / 2)) * 0.28;
    var y = (e.clientY - (r.top + r.height / 2)) * 0.35;
    m.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
  }
  function magnetLeave(e) {
    var m = e.currentTarget;
    m.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1)';
    m.style.transform = '';
    window.setTimeout(function () { m.style.transition = ''; }, 600);
  }

  function enable() {
    if (active) return;
    active = true;
    el = document.querySelector('.cursor');
    if (!el) return;
    dot = el.querySelector('.cursor__dot');
    ring = el.querySelector('.cursor__ring');
    label = el.querySelector('.cursor__label');
    document.documentElement.classList.add('has-cursor');
    document.body.classList.add('has-cursor');
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    if (!reduce.matches) {
      magnets = Array.prototype.slice.call(document.querySelectorAll('[data-magnetic]'));
      magnets.forEach(function (m) {
        m.addEventListener('pointermove', magnetMove);
        m.addEventListener('pointerleave', magnetLeave);
      });
    }
  }

  function disable() {
    if (!active) return;
    active = false;
    document.documentElement.classList.remove('has-cursor');
    document.body.classList.remove('has-cursor');
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerover', onOver);
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerup', onUp);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    magnets.forEach(function (m) {
      m.removeEventListener('pointermove', magnetMove);
      m.removeEventListener('pointerleave', magnetLeave);
      m.style.transform = '';
    });
    magnets = [];
    if (raf) cancelAnimationFrame(raf);
    raf = null;
  }

  function evaluate() { finePointer.matches ? enable() : disable(); }

  document.addEventListener('DOMContentLoaded', evaluate);
  if (finePointer.addEventListener) finePointer.addEventListener('change', evaluate);

  // Let other modules refresh the cursor state (e.g. after a modal closes)
  window.ZSCursor = { refresh: function (t) { if (active) setState(t || null); } };
})();
