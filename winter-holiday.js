/* Djembe Dragonfire — secular winter holiday decor.
   1. Falling snow: pure-CSS animated layer (GPU composited), capped density.
   2. Garland + blinking lights + ornaments draped over every content card on
      every page, injected once per card.
   No requestAnimationFrame loop -> negligible CPU on Brave/Chromium. */
(function () {
  'use strict';

  if (window.__djembeWinterHolidayLoaded) return;
  window.__djembeWinterHolidayLoaded = true;

  var mm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduceMotion = mm && mm.matches;

  var root = document.documentElement || document;
  root.classList && root.classList.add('js');

  /* ---------- 1. Falling snow ---------- */
  function addSnow() {
    if (reduceMotion) return; // reduced-motion users get no falling snow

    var layer = document.createElement('div');
    layer.className = 'winter-snow-layer';
    layer.setAttribute('aria-hidden', 'true');

    var fallback = { w: 1400, h: 900 };
    var w = window.innerWidth || fallback.w;
    var h = window.innerHeight || fallback.h;
    var count = Math.min(44, Math.max(20, Math.round((w * h) / 32000)));
    if (w <= 640) count = Math.min(28, count);

    var FRAGMENT = document.createDocumentFragment();
    for (var i = 0; i < count; i++) {
      var s = document.createElement('span');
      s.className = 'winter-snowflake' + (Math.random() > 0.5 ? ' sway' : '');

      var size = (2 + Math.random() * 4).toFixed(1);
      var left = (Math.random() * 100).toFixed(2);
      var dur = (9 + Math.random() * 9).toFixed(1);
      var delay = (-Math.random() * 18).toFixed(1);
      var op = (0.4 + Math.random() * 0.55).toFixed(2);
      var drift = ((Math.random() * 6) - 3).toFixed(1);
      var swayMid = ((Math.random() * 7) - 3.5).toFixed(1);
      var swayEnd = ((Math.random() * 7) - 3.5).toFixed(1);
      var spin = (180 + Math.random() * 320).toFixed(0);

      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.left = left + 'vw';
      s.style.setProperty('--drift-start', drift + 'vw');
      s.style.setProperty('--drift-end', (parseFloat(drift) + (Math.random() * 4) - 2).toFixed(1) + 'vw');
      s.style.setProperty('--sway-mid', swayMid + 'vw');
      s.style.setProperty('--sway-end', swayEnd + 'vw');
      s.style.setProperty('--spin', spin + 'deg');
      s.style.setProperty('--flake-opacity', op);
      s.style.animationDuration = dur + 's';
      s.style.animationDelay = delay + 's';

      FRAGMENT.appendChild(s);
    }
    layer.appendChild(FRAGMENT);
    document.body.appendChild(layer);
  }

  /* ---------- 2. Garland decor ---------- */
  // Card/box containers that hold content across every page. Match by known
  // class; each gets one garland draped over its top corners. Deduped.
  var GARLAND_SELECTORS = [
    '.stage-copy', '.stage-portrait',
    '.reveal-card', '.modern-story', '.modern-contact',
    '.booking-card', '.review-card', '.sample-card',
    '.recent-show-card', '.media-card', '.photo-card',
    '.modern-listen .player-card', '.player-card',
    '.calendar-card', '.song-card', '.panel',
    '.page-hero', '.featured-song-panel', '.song-of-week',
    '.link-card', '.contact-hub-card', '.direct-contact-card', '.approval-card'
  ];

  function buildGarland() {
    var seen = 0;
    var MAX_GARLANDS = 24; // hard cap per page so we never overload a long page
    var MAX_LIGHTS = 60;   // cap total blinking lights page-wide (opacity anim cost)
    var lightsUsed = 0;

    document.querySelectorAll(GARLAND_SELECTORS.join(',')).forEach(function (card) {
      if (seen >= MAX_GARLANDS) return;
      if (card.querySelector('.holiday-garland')) return;
      if (card.getAttribute('data-holiday-garland') === 'skip') return;

      // card must be positioned for absolute children; default to relative.
      var cs = window.getComputedStyle(card);
      if (cs.position === 'static') card.style.position = 'relative';

      var garland = document.createElement('div');
      garland.className = 'holiday-garland';
      garland.setAttribute('aria-hidden', 'true');

      var swag = document.createElement('span');
      swag.className = 'holiday-garland-swag';
      garland.appendChild(swag);

      // string lights (blink) — only up to the global page cap.
      var LIGHT_COLORS = ['#ff5252', '#22d3ee', '#a0e85c', '#f6c76c', '#ff5252'];
      var offsets = [12, 30, 50, 70, 88];
      for (var j = 0; j < offsets.length; j++) {
        if (lightsUsed >= MAX_LIGHTS) break;
        var light = document.createElement('span');
        light.className = 'holiday-light';
        light.style.left = offsets[j] + '%';
        light.style.setProperty('--holiday-light-c', LIGHT_COLORS[j]);
        light.style.animationDuration = (1.8 + Math.random() * 1.4).toFixed(2) + 's';
        light.style.animationDelay = (-Math.random() * 3).toFixed(2) + 's';
        garland.appendChild(light);
        lightsUsed++;
      }

      var ball = document.createElement('span');
      ball.className = 'holiday-ornament';
      ball.setAttribute('aria-hidden', 'true');
      garland.appendChild(ball);

      card.appendChild(garland);
      seen++;
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      addSnow();
      buildGarland();
    }, { once: true });
  } else {
    addSnow();
    buildGarland();
  }
})();
