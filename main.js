/* =============================================================================
   Myriame & Youssef — Save the Date controller
   ============================================================================= */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WEDDING = new Date('2027-10-29T00:00:00+01:00');

  /* ---------------------------------------------------------------------------
     Petals
     --------------------------------------------------------------------------- */
  function seedPetals() {
    var host = document.getElementById('petals');
    if (!host || reduced) return;
    var count = window.innerWidth < 700 ? 10 : 16;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < count; i++) {
      var p = document.createElement('span');
      p.className = 'petal';
      p.style.left = (Math.random() * 100).toFixed(2) + '%';
      p.style.setProperty('--w', (7 + Math.random() * 10).toFixed(1) + 'px');
      p.style.setProperty('--x', (Math.random() * 200 - 100).toFixed(0) + 'px');
      p.style.setProperty('--t', (13 + Math.random() * 15).toFixed(1) + 's');
      p.style.setProperty('--delay', (-Math.random() * 20).toFixed(1) + 's');
      p.style.setProperty('--o', (0.22 + Math.random() * 0.35).toFixed(2));
      frag.appendChild(p);
    }
    host.appendChild(frag);
  }

  /* ---------------------------------------------------------------------------
     Split headline text into per-character spans
     --------------------------------------------------------------------------- */
  function splitText(el, base, step, tracked) {
    var text = el.textContent;
    el.textContent = '';
    el.setAttribute('aria-label', text);
    for (var i = 0; i < text.length; i++) {
      var span = document.createElement('span');
      span.className = tracked ? 'ch ch--trk' : 'ch';
      span.setAttribute('aria-hidden', 'true');
      span.textContent = text[i];
      span.style.setProperty('--cd', (base + i * step).toFixed(3) + 's');
      el.appendChild(span);
    }
  }

  function prepareHeroType() {
    var eyebrow = document.querySelector('[data-letters]');
    if (eyebrow) splitText(eyebrow, 0.55, 0.025, true);
    var names = document.querySelectorAll('[data-letters-script]');
    for (var i = 0; i < names.length; i++) {
      splitText(names[i], 0.8 + i * 0.45, 0.055, false);
    }
  }

  /* ---------------------------------------------------------------------------
     Olive envelope gate -> voilages & lanternes
     --------------------------------------------------------------------------- */
  function openGate() {
    var gate = document.getElementById('gate');
    if (!gate || gate.classList.contains('is-opening')) return;

    gate.classList.add('is-opening');

    window.setTimeout(function () {
      gate.classList.add('is-done');
      document.body.classList.remove('is-sealed');
      document.body.classList.add('is-open');
      window.scrollTo(0, 0);
    }, reduced ? 60 : 1050);

    window.setTimeout(function () {
      document.body.classList.add('stage-retired');
      var stage = document.getElementById('stage');
      if (stage) stage.style.display = 'none';
    }, reduced ? 200 : 3200);
  }

  function wireGate() {
    var openBtn = document.getElementById('openBtn');
    var gate = document.getElementById('gate');
    if (!gate) return;
    if (openBtn) openBtn.addEventListener('click', openGate);
    gate.addEventListener('click', function (e) {
      if (e.target !== openBtn) openGate();
    });
    document.addEventListener('keydown', function (e) {
      if (document.body.classList.contains('is-sealed') &&
          (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        openGate();
      }
    });
  }

  /* ---------------------------------------------------------------------------
     Scroll reveals
     --------------------------------------------------------------------------- */
  var revealQueue = [];

  function revealPass() {
    if (!revealQueue.length) return;
    var vh = window.innerHeight;
    var still = [];
    for (var i = 0; i < revealQueue.length; i++) {
      var el = revealQueue[i];
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.9 && r.bottom > 0) {
        el.classList.add('in');
      } else {
        still.push(el);
      }
    }
    revealQueue = still;
  }

  function wireReveals() {
    var items = document.querySelectorAll('[data-reveal]');
    for (var i = 0; i < items.length; i++) revealQueue.push(items[i]);
    revealPass();
  }

  /* ---------------------------------------------------------------------------
     Countdown -> 29 octobre 2027
     --------------------------------------------------------------------------- */
  function wireCountdown() {
    var fields = {};
    var nodes = document.querySelectorAll('[data-unit]');
    if (!nodes.length) return;
    for (var i = 0; i < nodes.length; i++) fields[nodes[i].dataset.unit] = nodes[i];

    function pad(n) { return n < 10 ? '0' + n : String(n); }

    function tick() {
      var diff = Math.max(0, WEDDING.getTime() - Date.now());
      var s = Math.floor(diff / 1000);
      var next = {
        days: pad(Math.floor(s / 86400)),
        hours: pad(Math.floor((s % 86400) / 3600)),
        minutes: pad(Math.floor((s % 3600) / 60)),
        seconds: pad(s % 60)
      };
      Object.keys(next).forEach(function (key) {
        var el = fields[key];
        if (!el || el.textContent === next[key]) return;
        el.textContent = next[key];
        if (reduced) return;
        el.classList.remove('tick');
        void el.offsetWidth;
        el.classList.add('tick');
      });
    }

    tick();
    window.setInterval(tick, 1000);
  }

  /* ---------------------------------------------------------------------------
     Parallax + timeline draw
     --------------------------------------------------------------------------- */
  function wireScrollMotion() {
    var layers = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
    var timeline = document.getElementById('timeline');
    var fill = document.getElementById('timelineFill');
    var queued = false;

    function frame() {
      queued = false;
      var vh = window.innerHeight;

      revealPass();
      if (reduced) return;

      layers.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.bottom < -vh || rect.top > vh * 2) return;
        var depth = parseFloat(el.dataset.parallax) || 0.1;
        var offset = (rect.top + rect.height / 2 - vh / 2) * depth;
        el.style.transform = 'translate3d(0,' + offset.toFixed(2) + 'px,0)';
      });

      if (timeline && fill) {
        var r = timeline.getBoundingClientRect();
        var progress = (vh * 0.72 - r.top) / r.height;
        progress = Math.min(1, Math.max(0, progress));
        fill.style.scale = '1 ' + progress.toFixed(3);
      }
    }

    function onScroll() {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(frame);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    frame();
  }

  seedPetals();
  prepareHeroType();
  wireGate();
  wireReveals();
  if (reduced) revealQueue = [];
  wireCountdown();
  wireScrollMotion();
})();