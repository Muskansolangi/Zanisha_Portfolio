/* ==========================================================================
   navigation.js — floating nav, full-screen menu, active section,
   anchor scrolling, hide-on-scroll.
   ========================================================================== */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  var nav, toggle, toggleLabel, menu, menuBg, links, sectionN, sectionT;
  var isOpen = false;
  var lastFocus = null;

  /* ---------- Scrolling to anchors ---------- */
  function scrollToTarget(id) {
    var target = id === 'top' ? document.body : document.getElementById(id);
    if (!target) return;
    var top = id === 'top' ? 0 : target.getBoundingClientRect().top + window.pageYOffset;
    window.scrollTo({ top: top, behavior: reduce.matches ? 'auto' : 'smooth' });
    // Move focus for keyboard / screen-reader users without jumping the page
    var focusEl = id === 'top' ? document.getElementById('top') : target;
    if (focusEl) {
      if (!focusEl.hasAttribute('tabindex')) focusEl.setAttribute('tabindex', '-1');
      focusEl.focus({ preventScroll: true });
    }
  }

  function onAnchorClick(e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (!id) return;
    if (id !== 'top' && !document.getElementById(id)) return;
    e.preventDefault();
    if (isOpen) {
      closeMenu(function () { scrollToTarget(id); });
    } else {
      scrollToTarget(id);
    }
    if (history.replaceState) history.replaceState(null, '', id === 'top' ? location.pathname : '#' + id);
  }

  /* ---------- Menu ---------- */
  function focusables() {
    return Array.prototype.slice.call(
      document.querySelectorAll('.nav a, .nav button, #menu a')
    ).filter(function (el) { return el.offsetParent !== null; });
  }

  function trap(e) {
    if (!isOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(); return; }
    if (e.key !== 'Tab') return;
    var f = focusables();
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function openMenu() {
    if (isOpen) return;
    isOpen = true;
    lastFocus = document.activeElement;
    menu.hidden = false;
    document.body.classList.add('menu-open', 'is-locked');
    toggle.setAttribute('aria-expanded', 'true');
    toggleLabel.textContent = 'Close';
    nav.classList.remove('is-hidden');

    var g = window.gsap;
    if (g && !reduce.matches) {
      g.killTweensOf([menuBg, links]);
      g.fromTo(menuBg, { clipPath: 'circle(0% at calc(100% - 5rem) 2.4rem)' },
        { clipPath: 'circle(150% at calc(100% - 5rem) 2.4rem)', duration: 0.9, ease: 'expo.inOut' });
      g.fromTo(links, { yPercent: 110, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: 0.05, delay: 0.35 });
      g.fromTo('.menu__aside > *', { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.05, delay: 0.6 });
    } else {
      menuBg.style.clipPath = 'none';
    }
    window.setTimeout(function () { if (links[0]) links[0].focus(); }, reduce.matches ? 0 : 450);
  }

  function closeMenu(after) {
    if (!isOpen) return;
    isOpen = false;
    toggle.setAttribute('aria-expanded', 'false');
    toggleLabel.textContent = 'Menu';
    document.body.classList.remove('menu-open', 'is-locked');

    var done = function () {
      menu.hidden = true;
      if (typeof after === 'function') after();
      else if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    };
    var g = window.gsap;
    if (g && !reduce.matches) {
      g.to(links, { yPercent: -60, opacity: 0, duration: 0.35, ease: 'power2.in', stagger: 0.02 });
      g.to(menuBg, { clipPath: 'circle(0% at calc(100% - 5rem) 2.4rem)', duration: 0.7, ease: 'expo.inOut', delay: 0.15, onComplete: done });
    } else {
      done();
    }
  }

  /* ---------- Active section ---------- */
  function setActive(sec) {
    var n = sec.getAttribute('data-section');
    var t = sec.getAttribute('data-title');
    if (sectionT.textContent === t) return;
    sectionN.textContent = n;
    sectionT.textContent = t;
    if (window.gsap && !reduce.matches) {
      window.gsap.fromTo([sectionN, sectionT], { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'power3.out', stagger: 0.04 });
    }
    links.forEach(function (l) {
      var current = l.getAttribute('href') === '#' + sec.id;
      l.classList.toggle('is-current', current);
      if (current) l.setAttribute('aria-current', 'location'); else l.removeAttribute('aria-current');
    });
  }

  function watchSections() {
    var sections = document.querySelectorAll('[data-section]');
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target); });
    }, { rootMargin: '-48% 0px -48% 0px', threshold: 0 });
    sections.forEach(function (s) { io.observe(s); });
  }

  /* ---------- Hide on scroll down, show on scroll up ---------- */
  function watchScroll() {
    var lastY = window.pageYOffset;
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.pageYOffset;
        if (!isOpen) {
          var down = y > lastY + 4;
          var up = y < lastY - 4;
          if (down && y > window.innerHeight * 0.6) nav.classList.add('is-hidden');
          else if (up || y < 80) nav.classList.remove('is-hidden');
        }
        lastY = y;
        ticking = false;
      });
    }, { passive: true });
    // Keyboard users always get the nav back when they focus inside it
    nav.addEventListener('focusin', function () { nav.classList.remove('is-hidden'); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    nav = document.querySelector('[data-nav]');
    toggle = document.querySelector('.menu-toggle');
    toggleLabel = toggle.querySelector('.menu-toggle__label');
    menu = document.getElementById('menu');
    menuBg = menu.querySelector('.menu__bg');
    links = Array.prototype.slice.call(menu.querySelectorAll('[data-menu-link]'));
    sectionN = nav.querySelector('.nav__section-n');
    sectionT = nav.querySelector('.nav__section-t');

    toggle.addEventListener('click', function () { isOpen ? closeMenu() : openMenu(); });
    document.addEventListener('keydown', trap);
    document.addEventListener('click', onAnchorClick);
    watchSections();
    watchScroll();
  });

  window.ZSNav = { close: closeMenu, scrollTo: scrollToTarget };
})();
