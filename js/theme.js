/* ==========================================================================
   theme.js — dark / light theme.
   Loaded in <head> (not deferred) so the saved theme is applied before
   the first paint. Dark is the default experience.
   ========================================================================== */
(function () {
  'use strict';

  var KEY = 'zs-theme';
  var root = document.documentElement;

  function read() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function save(v) {
    try { localStorage.setItem(KEY, v); } catch (e) { /* storage unavailable — theme still works for this visit */ }
  }

  var saved = read();
  var initial = saved === 'light' || saved === 'dark' ? saved : 'dark';
  root.setAttribute('data-theme', initial);
  root.classList.add('js');
  // Motion start-states are only applied when the visitor accepts motion.
  // animations.js confirms with "motion-ready"; main.js removes the class if GSAP fails.
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) root.classList.add('js-motion');

  function current() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }

  function syncUI() {
    var t = current();
    var label = t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      b.setAttribute('aria-label', label);
      b.setAttribute('title', label);
    });
  }

  function apply(t) {
    root.setAttribute('data-theme', t);
    save(t);
    syncUI();
    document.dispatchEvent(new CustomEvent('themechange', { detail: { theme: t } }));
  }

  function toggle(evt) {
    var next = current() === 'dark' ? 'light' : 'dark';
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Circular reveal from the toggle, where the View Transitions API exists
    if (document.startViewTransition && !reduce) {
      var r = evt && evt.currentTarget ? evt.currentTarget.getBoundingClientRect() : null;
      var x = r ? r.left + r.width / 2 : innerWidth - 60;
      var y = r ? r.top + r.height / 2 : 40;
      var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      var vt = document.startViewTransition(function () { apply(next); });
      vt.ready.then(function () {
        root.animate(
          { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + end + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 750, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(function () {});
      return;
    }

    // Fallback: smooth colour cross-fade
    if (!reduce) {
      root.classList.add('theme-anim');
      window.setTimeout(function () { root.classList.remove('theme-anim'); }, 700);
    }
    apply(next);
  }

  document.addEventListener('DOMContentLoaded', function () {
    syncUI();
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      b.addEventListener('click', toggle);
    });
  });

  window.ZSTheme = { toggle: toggle, current: current };
})();
