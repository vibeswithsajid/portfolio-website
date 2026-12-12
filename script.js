/* ============================================================
   SAJID ALI site: behaviour
   Edit the CONFIG block to change contact details.
   ============================================================ */
(function () {
  'use strict';

  /* ── CONFIG ─────────────────────────────────────────────── */
  var CONFIG = {
    email: 'workwithsajid24@gmail.com',
    whatsapp: '919739831974',          // country code + number, no + or spaces
    whatsappText: 'Hi Sajid, I saw your site and want Reels edited for my brand.',
    calUrl: ''                          // paste your Cal.com link here, e.g. https://cal.com/yourname/intro. Empty = booking buttons stay hidden.
  };

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ── contact links ── */
  $$('[data-wa]').forEach(function (a) {
    var text = a.getAttribute('data-wa-text') || CONFIG.whatsappText;
    a.href = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(text);
    a.target = '_blank';
    a.rel = 'noopener';
  });
  $$('[data-mail]').forEach(function (a) {
    a.href = 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent('Reels project');
  });
  if (CONFIG.calUrl) {
    $$('[data-cal]').forEach(function (a) {
      a.href = CONFIG.calUrl;
      a.target = '_blank';
      a.rel = 'noopener';
      a.hidden = false;
    });
  }

  var copyBtn = $('#copy-mail');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var ok = $('#copy-ok');
      var done = function (msg) { ok.textContent = msg; setTimeout(function () { ok.textContent = ''; }, 2000); };
      try {
        navigator.clipboard.writeText(CONFIG.email).then(function () { done('Copied'); }, function () { done('Select and copy'); });
      } catch (e) { done('Select and copy'); }
    });
  }

  var yr = $('#yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ── smooth scroll (Lenis) ── */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });
    if (window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  // anchor links
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var el = document.getElementById(id.slice(1));
      if (!el) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(el, { offset: -56 });
      else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      history.replaceState(null, '', id);
    });
  });

  /* ── timecode + playhead bar ── */
  var bar = $('#bar'), tc = $('#tc');
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (bar) bar.style.transform = 'scaleX(' + p + ')';
    if (tc) {
      var secs = p * 60;
      var s = Math.floor(secs);
      var f = Math.floor((secs - s) * 30);
      tc.textContent = '00:00:' + pad(s) + ':' + pad(f);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── reveal on scroll ── */
  var rev = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rev.forEach(function (el, i) {
      el.style.transitionDelay = (i % 3) * 70 + 'ms';
      io.observe(el);
    });
  } else {
    rev.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ── count-up numbers (final value is already in the HTML) ── */
  var counters = $$('[data-count]');
  if ('IntersectionObserver' in window && !reduce) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, to = parseFloat(el.getAttribute('data-to')), dec = parseInt(el.getAttribute('data-dec') || '0', 10);
        var start = null, dur = 1400;
        cio.unobserve(el);
        var step = function (t) {
          if (start === null) start = t;
          var k = Math.min(1, (t - start) / dur);
          var e = 1 - Math.pow(1 - k, 3);
          el.textContent = (to * e).toFixed(dec);
          if (k < 1) requestAnimationFrame(step); else el.textContent = to.toFixed(dec);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ── hero parallax (headline drifts slower than the phones) ── */
  if (!reduce && window.gsap && window.ScrollTrigger) {
    $$('[data-parallax]').forEach(function (el) {
      window.gsap.to(el, {
        y: parseFloat(el.getAttribute('data-parallax')),
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      });
    });
  }

  /* ── work filter ── */
  var chips = $$('.chip');
  var items = $$('#grid > li');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var f = c.getAttribute('data-filter');
      chips.forEach(function (x) {
        var on = x === c;
        x.classList.toggle('is-on', on);
        x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      items.forEach(function (li) { li.hidden = !(f === 'all' || li.getAttribute('data-cat') === f); });
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
  });

  /* ── video player ── */
  var dlg = $('#player'), stage = $('#player-stage'), cap = $('#player-cap'), closeBtn = $('#player-x');
  var lastFocus = null;

  function clearStage() { stage.innerHTML = ''; }

  function openPlayer(card) {
    var embed = card.getAttribute('data-embed');
    var file = card.getAttribute('data-video');
    var watch = card.getAttribute('data-watch');
    var title = card.getAttribute('data-title') || 'Video';
    clearStage();

    if (embed) {
      var f = document.createElement('iframe');
      f.src = embed + (embed.indexOf('?') > -1 ? '&' : '?') + 'autoplay=true&loop=false&muted=false&preload=true';
      f.allow = 'accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.title = title;
      f.setAttribute('allowfullscreen', '');
      stage.appendChild(f);
    } else if (file) {
      var v = document.createElement('video');
      v.src = file; v.controls = true; v.autoplay = true; v.playsInline = true;
      v.setAttribute('aria-label', title);
      stage.appendChild(v);
    } else {
      var box = document.createElement('div');
      box.className = 'player__fallback';
      var p = document.createElement('p');
      p.textContent = 'This video plays on ' + (watch && watch.indexOf('instagram') > -1 ? 'Instagram' : 'Google Drive') + '.';
      box.appendChild(p);
      if (watch) {
        var a = document.createElement('a');
        a.className = 'btn btn--hot';
        a.href = watch; a.target = '_blank'; a.rel = 'noopener';
        a.textContent = 'Watch ' + title;
        box.appendChild(a);
      }
      stage.appendChild(box);
    }
    cap.textContent = title;
    lastFocus = card;
    if (lenis) lenis.stop();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }

  function closePlayer() {
    if (dlg.close) dlg.close(); else dlg.removeAttribute('open');
  }
  dlg.addEventListener('close', function () {
    clearStage();
    if (lenis) lenis.start();
    if (lastFocus) lastFocus.focus();
  });
  closeBtn.addEventListener('click', closePlayer);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) closePlayer(); });

  $$('.card').forEach(function (card) {
    card.addEventListener('click', function () { openPlayer(card); });
  });
})();
