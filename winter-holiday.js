/* Djembe Dragonfire — secular winter holiday snow.
   Injects one fixed snow layer. Flakes are pure-CSS animated (GPU composited),
   capped in count, sized by viewport, and skipped for reduced-motion users.
   No requestAnimationFrame loop -> negligible CPU on Brave/Chromium. */
(function () {
  'use strict';

  if (window.__djembeWinterSnowLoaded) return;
  window.__djembeWinterSnowLoaded = true;

  var mm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  if (mm && mm.matches) return;

  var root = document.documentElement || document;
  root.classList && root.classList.add('js');

  var layer = document.createElement('div');
  layer.className = 'winter-snow-layer';
  layer.setAttribute('aria-hidden', 'true');

  // Flake density scales a bit with width but stays capped for perf.
  var fallback = { w: 1400, h: 900 };
  var w = window.innerWidth || fallback.w;
  var h = window.innerHeight || fallback.h;
  // Conservative density so the layer stays light even alongside the site's
  // existing curtain/particle/lights animations (Brave/Chromium friendly).
  var count = Math.min(44, Math.max(20, Math.round((w * h) / 32000)));
  if (w <= 640) count = Math.min(28, count);

  var FRAGMENT = document.createDocumentFragment();
  for (var i = 0; i < count; i++) {
    var s = document.createElement('span');
    s.className = 'winter-snowflake' + (Math.random() > 0.5 ? ' sway' : '');

    var size = (2 + Math.random() * 4).toFixed(1); // px
    var left = (Math.random() * 100).toFixed(2);   // vw
    var dur = (9 + Math.random() * 9).toFixed(1);  // s
    var delay = (-Math.random() * 18).toFixed(1);  // s (negative => mid-fall on load)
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
})();
