/* ==========================================================================
   animations.js — the cinematic layer (GSAP + ScrollTrigger).

   WOW 1  Hero: the name scatters, the surname fills in and the arched
          portrait opens to full screen.
   WOW 2  Selected work: the room turns sideways into a horizontal gallery.
   WOW 3  Feature: the LOST poster expands from a slit to full screen.
   WOW 4  Journey: a burgundy disc floods the screen to open the timeline.
   WOW 5  Contact: lines rise out of the dark, the glow follows the pointer.

   Pinned/scrubbed scenes run only on wide screens with motion allowed.
   Phones get light reveals; reduced-motion gets none.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;

  function splitWords(el) {
    if (el.dataset.splitDone) return el.querySelectorAll('.sw > span');
    var frag = document.createDocumentFragment();
    Array.prototype.slice.call(el.childNodes).forEach(function (node) {
      if (node.nodeType === 3) {
        node.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          var o = document.createElement('span'); o.className = 'sw';
          var i = document.createElement('span'); i.textContent = part;
          o.appendChild(i); frag.appendChild(o);
        });
      } else {
        var w = document.createElement('span'); w.className = 'sw';
        var inner = document.createElement('span');
        inner.appendChild(node);
        w.appendChild(inner); frag.appendChild(w);
      }
    });
    el.innerHTML = '';
    el.appendChild(frag);
    el.dataset.splitDone = '1';
    return el.querySelectorAll('.sw > span');
  }

  function splitLead(el) {
    if (el.dataset.leadDone) return el.querySelectorAll('.w');
    var words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
    el.dataset.leadDone = '1';
    return el.querySelectorAll('.w');
  }

  function init() {
    var gsap = window.gsap;
    var ST = window.ScrollTrigger;
    if (!gsap || !ST) { root.classList.remove('js-motion'); return; }
    gsap.registerPlugin(ST);
    if (window.Flip) gsap.registerPlugin(window.Flip);

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { root.classList.remove('js-motion'); return; }
    root.classList.add('motion-ready');

    /* ---------------- Hero intro (all sizes) ---------------- */
    var chars = gsap.utils.toArray('.hero__first .ch');
    var intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
    intro
      .fromTo('.hero__portrait', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6 }, 0.1)
      .fromTo('.hero__portrait img', { scale: 1.3 }, { scale: 1, duration: 2.2 }, 0.1)
      .set('.hero__first', { opacity: 1 }, 0.2)
      .from(chars, { yPercent: 90, rotation: 7, duration: 1.4, stagger: 0.06 }, 0.2)
      .fromTo('.hero__last', { opacity: 0, xPercent: 12 }, { opacity: 1, xPercent: 0, duration: 1.4 }, 0.7)
      .fromTo(['.hero__kicker', '.hero__statement', '.hero__meta', '.hero__scroll'],
        { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.08 }, 0.9)
      .fromTo('.hero__orbit', { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 1.8 }, 0.8);

    /* ---------------- Shared reveals ---------------- */
    gsap.utils.toArray('[data-split]').forEach(function (h) {
      var words = splitWords(h);
      gsap.from(words, {
        yPercent: 110, rotation: 3, duration: 1.2, ease: 'expo.out', stagger: 0.05,
        scrollTrigger: { trigger: h, start: 'top 85%', once: true }
      });
    });

    ST.batch('[data-reveal]', {
      start: 'top 88%',
      once: true,
      onEnter: function (els) {
        gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1, overwrite: true });
      }
    });

    // Archive tiles (filters re-show them, see main.js)
    var tiles = gsap.utils.toArray('.archive .tile');
    gsap.set(tiles, { opacity: 0, y: 70 });
    ST.batch(tiles, {
      start: 'top 92%',
      once: true,
      onEnter: function (els) {
        gsap.to(els, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, overwrite: true });
      }
    });

    gsap.from('.skill', {
      opacity: 0, x: -30, duration: 0.9, ease: 'power3.out', stagger: 0.05,
      scrollTrigger: { trigger: '.skills__list', start: 'top 80%', once: true }
    });
    gsap.from('.service', {
      opacity: 0, y: 40, duration: 1, ease: 'expo.out', stagger: 0.08,
      scrollTrigger: { trigger: '.services__list', start: 'top 82%', once: true }
    });

    // Contact — WOW 5 (lines rise out of the dark)
    gsap.from('.contact__title .line > span', {
      yPercent: 115, duration: 1.4, ease: 'expo.out', stagger: 0.12,
      scrollTrigger: { trigger: '.contact__title', start: 'top 80%', once: true }
    });
    gsap.from(['.contact__details', '.form'], {
      opacity: 0, y: 50, duration: 1.2, ease: 'expo.out', stagger: 0.15,
      scrollTrigger: { trigger: '.contact__grid', start: 'top 85%', once: true }
    });

    // Education rail draws as you read
    gsap.fromTo('.edu__rail i', { scaleY: 0 }, {
      scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: '.edu', start: 'top 70%', end: 'bottom 70%', scrub: true }
    });

    /* ---------------- Responsive scenes ---------------- */
    var mm = gsap.matchMedia();

    mm.add('(min-width: 900px) and (min-aspect-ratio: 4/5)', function () {
      var hero = document.querySelector('.hero');
      var stage = hero.querySelector('.hero__stage');

      /* WOW 1 — hero transforms */
      var spread = function (i) { return (i - (chars.length - 1) / 2) * 55; };
      var heroTl = gsap.timeline({
        scrollTrigger: {
          trigger: hero, start: 'top top', end: '+=140%', pin: true, scrub: 0.8,
          invalidateOnRefresh: true, anticipatePin: 1
        },
        defaults: { ease: 'none' }
      });
      heroTl
        .fromTo(['.hero__kicker', '.hero__statement', '.hero__meta', '.hero__scroll'],
          { opacity: 1, y: 0 }, { opacity: 0, y: -50, duration: 0.25, stagger: 0.02 }, 0)
        .to(chars, {
          xPercent: function (i) { return spread(i); },
          y: function (i) { return -window.innerHeight * (0.12 + ((i * 37) % 10) / 40); },
          scale: 1.35, opacity: 0, duration: 0.7, stagger: { each: 0.03, from: 'center' }
        }, 0)
        .fromTo('.hero__last', { '--fill': 0 }, { xPercent: -38, '--fill': 1, duration: 0.6 }, 0)
        .to('.hero__last', { opacity: 0, duration: 0.2 }, 0.55)
        .to('.hero__orbit', { scale: 2.6, opacity: 0, duration: 0.5 }, 0)
        .to('.hero__portrait', {
          left: 0,
          width: function () { return stage.clientWidth; },
          height: function () { return stage.clientHeight; },
          borderRadius: 0,
          duration: 0.8, ease: 'power2.inOut'
        }, 0.1)
        .to('.hero__tint', { backgroundColor: 'rgba(113, 59, 75, .55)', duration: 0.5 }, 0.5);

      /* About — words light up as you read */
      var lead = document.querySelector('.about__lead');
      var leadWords = splitLead(lead);
      gsap.fromTo(leadWords, { opacity: 0.16 }, {
        opacity: 1, ease: 'none', stagger: 0.1,
        scrollTrigger: { trigger: lead, start: 'top 78%', end: 'bottom 45%', scrub: true }
      });
      gsap.to('[data-parallax]', {
        yPercent: function (i, el) { return parseFloat(el.dataset.parallax) || -8; },
        ease: 'none',
        scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true }
      });

      /* WOW 2 — horizontal gallery */
      var track = document.querySelector('.selected__track');
      var panels = gsap.utils.toArray('.selected .panel:not(.panel--intro):not(.panel--outro)');
      var count = document.querySelector('.selected__count');
      var distance = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
      var hTween = gsap.to(track, {
        x: function () { return -distance(); },
        ease: 'none',
        scrollTrigger: {
          trigger: '.selected', start: 'top top', end: function () { return '+=' + distance(); },
          pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: function (self) {
            gsap.set('.selected__line i', { scaleX: self.progress });
            var idx = Math.min(panels.length, Math.max(1, Math.round(self.progress * (panels.length + 1))));
            var txt = (idx < 10 ? '0' : '') + idx + ' / ' + (panels.length < 10 ? '0' : '') + panels.length;
            if (count.textContent !== txt) count.textContent = txt;
          }
        }
      });
      panels.forEach(function (p) {
        var media = p.querySelector('.panel__media');
        var num = p.querySelector('.panel__index');
        gsap.fromTo(media, { clipPath: 'inset(0% 0% 0% 100%)' }, {
          clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out',
          scrollTrigger: { trigger: p, containerAnimation: hTween, start: 'left 95%', end: 'left 35%', scrub: true }
        });
        gsap.fromTo(media.querySelector('img'), { scale: 1.25 }, {
          scale: 1, ease: 'none',
          scrollTrigger: { trigger: p, containerAnimation: hTween, start: 'left right', end: 'right left', scrub: true }
        });
        gsap.fromTo(num, { xPercent: 30 }, {
          xPercent: -30, ease: 'none',
          scrollTrigger: { trigger: p, containerAnimation: hTween, start: 'left right', end: 'right left', scrub: true }
        });
        gsap.from(p.querySelectorAll('.panel__text > *'), {
          opacity: 0, x: 60, stagger: 0.06, ease: 'power2.out',
          scrollTrigger: { trigger: p, containerAnimation: hTween, start: 'left 75%', end: 'left 30%', scrub: true }
        });
      });

      /* WOW 3 — feature expands to full screen */
      var fTl = gsap.timeline({
        scrollTrigger: { trigger: '.feature', start: 'top top', end: '+=160%', pin: true, scrub: 0.8, anticipatePin: 1 },
        defaults: { ease: 'none' }
      });
      fTl
        .fromTo('.feature__frame', { clipPath: 'inset(30% 39% 30% 39% round 18px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1, ease: 'power2.inOut' }, 0)
        .fromTo('.feature__frame img', { scale: 1.45 }, { scale: 1, duration: 1 }, 0)
        .fromTo('.feature__word--l', { opacity: 1, xPercent: 0 }, { xPercent: -60, opacity: 0, duration: 0.75 }, 0)
        .fromTo('.feature__word--r', { opacity: 1, xPercent: 0 }, { xPercent: 60, opacity: 0, duration: 0.75 }, 0)
        .fromTo('.feature__caption > *', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.05 }, 0.8);

      /* WOW 4 — journey curtain */
      var journey = document.querySelector('.journey');
      journey.classList.add('has-curtain');
      var t1 = splitWords(document.querySelector('.journey__t1'));
      var t2 = splitWords(document.querySelector('.journey__t2'));
      var jTl = gsap.timeline({
        scrollTrigger: { trigger: '.journey__intro', start: 'top top', end: '+=120%', pin: true, scrub: 0.8, anticipatePin: 1 },
        defaults: { ease: 'none' }
      });
      jTl
        .fromTo('.journey__disc', { scale: 0 }, { scale: 18, duration: 1, ease: 'power2.in' }, 0)
        .fromTo('.journey__intro .room-label', { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.75)
        .fromTo(t1, { yPercent: 110 }, { yPercent: 0, duration: 0.45, stagger: 0.08, ease: 'power3.out' }, 0.7)
        .fromTo(t2, { yPercent: 110 }, { yPercent: 0, duration: 0.45, stagger: 0.08, ease: 'power3.out' }, 0.85);

      gsap.utils.toArray('.edu__year').forEach(function (y) {
        gsap.fromTo(y, { xPercent: 25, opacity: 0 }, {
          xPercent: 0, opacity: 1, ease: 'expo.out', duration: 1.4,
          scrollTrigger: { trigger: y, start: 'top 85%', once: true }
        });
      });

      // Contact glow breathes in as the section arrives
      gsap.fromTo('.contact__glow', { scale: 0.35, opacity: 0.3 }, {
        scale: 1, opacity: 1, ease: 'none',
        scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'top 20%', scrub: true }
      });

      return function () { journey.classList.remove('has-curtain'); };
    });

    mm.add('(max-width: 899px), (max-aspect-ratio: 4/5)', function () {
      var lead = document.querySelector('.about__lead');
      var leadWords = splitLead(lead);
      gsap.fromTo(leadWords, { opacity: 0.2 }, {
        opacity: 1, ease: 'none', stagger: 0.1,
        scrollTrigger: { trigger: lead, start: 'top 85%', end: 'bottom 60%', scrub: true }
      });
      gsap.utils.toArray('.panel__media').forEach(function (m) {
        gsap.from(m, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.2, ease: 'expo.out',
          scrollTrigger: { trigger: '.selected', start: 'top 75%', once: true } });
      });
      gsap.fromTo('.feature__frame', { clipPath: 'inset(12% 12% 12% 12% round 14px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
        scrollTrigger: { trigger: '.feature', start: 'top 85%', end: 'top 20%', scrub: true }
      });
      var t = document.querySelectorAll('.journey__t1, .journey__t2');
      gsap.from(t, { yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1,
        scrollTrigger: { trigger: '.journey__intro', start: 'top 75%', once: true } });
    });

    // Recalculate once fonts and images have settled
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
    window.addEventListener('load', function () { ST.refresh(); }, { once: true });

    window.ZSMotion = { gsap: gsap, ST: ST, enabled: true };
  }

  document.addEventListener('DOMContentLoaded', init);
})();
