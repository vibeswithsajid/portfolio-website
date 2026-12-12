/* ============================================================
   SAJID ALI site: behaviour
   Smooth scroll: Lenis. Animation: Motion (vendor/motion.min.js).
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

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var M = window.Motion;
  var canAnimate = !!(M && M.animate && M.inView && M.scroll) && !reduce;
  // If animation is unavailable, everything stays visible (CSS fallback).
  if (!canAnimate) root.classList.add('nomotion');

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var EASE = [0.2, 0.7, 0.2, 1];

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
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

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
  function setProgress(p) {
    p = Math.min(1, Math.max(0, p));
    if (bar) bar.style.transform = 'scaleX(' + p + ')';
    if (tc) {
      var secs = p * 60, m = Math.floor(secs / 60), s = Math.floor(secs % 60), f = Math.floor((secs - Math.floor(secs)) * 30);
      tc.textContent = '00:' + pad(m) + ':' + pad(s) + ':' + pad(f);
    }
  }
  if (M && M.scroll) {
    M.scroll(function (p) { setProgress(p); });
  } else {
    window.addEventListener('scroll', function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
    }, { passive: true });
  }

  if (canAnimate) {
    var animate = M.animate, inView = M.inView, stagger = M.stagger;

    /* ── hero entrance ── */
    var heroLabel = $('.hero__label'), heroH = $('.hero__h'), phones = $$('.phone'), heroFoot = $('.hero__foot');
    animate(heroLabel, { opacity: [0, 1], y: [10, 0] }, { duration: 0.7, ease: EASE });
    animate(heroH, { opacity: [0, 1], y: [40, 0], filter: ['blur(10px)', 'blur(0px)'] }, { duration: 1.1, delay: 0.1, ease: EASE });
    animate(phones, { opacity: [0, 1], y: [120, 0] }, { duration: 1.2, delay: stagger(0.12, { startDelay: 0.3 }), ease: EASE });
    animate(heroFoot, { opacity: [0, 1], y: [24, 0] }, { duration: 0.9, delay: 0.8, ease: EASE });

    /* ── hero parallax: headline drifts up slower, phones rise faster ── */
    var hero = $('.hero');
    var phonesWrap = $('.phones');
    if (hero && M.scroll) {
      M.scroll(animate(heroH, { '--py': ['0px', '-36px'] }, { ease: 'linear' }), { target: hero, offset: ['start start', 'end start'] });
      M.scroll(animate(phonesWrap, { '--py': ['0px', '-70px'] }, { ease: 'linear' }), { target: hero, offset: ['start start', 'end start'] });
    }

    /* ── reveal on scroll, siblings in a row get a small stagger ── */
    var seen = new Map();
    $$('[data-reveal]').forEach(function (el) {
      var key = el.parentElement;
      var i = seen.get(key) || 0;
      seen.set(key, i + 1);
      el.__delay = Math.min(i, 5) * 0.07;
    });
    inView('[data-reveal]', function (info) {
      var el = info && info.nodeType === 1 ? info : info.target;
      animate(el, { opacity: [0, 1], y: [28, 0] }, { duration: 0.9, delay: el.__delay || 0, ease: EASE });
    }, { amount: 0.15, margin: '0px 0px -6% 0px' });

    /* ── count-up numbers (final value is already in the HTML) ── */
    $$('[data-count]').forEach(function (el) {
      var to = parseFloat(el.getAttribute('data-to')), dec = parseInt(el.getAttribute('data-dec') || '0', 10);
      inView(el, function () {
        animate(0, to, {
          duration: 1.6, ease: EASE,
          onUpdate: function (v) { el.textContent = v.toFixed(dec); },
          onComplete: function () { el.textContent = to.toFixed(dec); }
        });
      }, { amount: 0.6 });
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
      var shown = [];
      items.forEach(function (li) {
        var show = f === 'all' || li.getAttribute('data-cat') === f;
        li.hidden = !show;
        if (show) shown.push(li);
      });
      if (canAnimate) {
        M.animate(shown, { opacity: [0, 1], y: [18, 0] }, { duration: 0.5, delay: M.stagger(0.045), ease: EASE });
      }
    });
  });

  /* ── video player ── */
  var dlg = $('#player'), stage = $('#player-stage'), cap = $('#player-cap'), closeBtn = $('#player-x'), orig = $('#player-orig');
  var lastFocus = null;

  function clearStage() { stage.innerHTML = ''; stage.classList.remove('is-ig'); }

  function openPlayer(card) {
    var embed = card.getAttribute('data-embed');
    var file = card.getAttribute('data-video');
    var watch = card.getAttribute('data-watch');
    var title = card.getAttribute('data-title') || 'Video';
    clearStage();

    if (embed) {
      var f = document.createElement('iframe');
      var isBunny = embed.indexOf('mediadelivery.net') > -1;
      f.src = isBunny ? embed + (embed.indexOf('?') > -1 ? '&' : '?') + 'autoplay=true&preload=true' : embed;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.title = title;
      f.loading = 'eager';
      f.setAttribute('allowfullscreen', '');
      if (embed.indexOf('instagram.com') > -1) stage.classList.add('is-ig');
      stage.appendChild(f);
    } else if (file) {
      var v = document.createElement('video');
      v.src = file; v.controls = true; v.autoplay = true; v.playsInline = true;
      v.setAttribute('aria-label', title);
      stage.appendChild(v);
    } else if (watch) {
      var box = document.createElement('div');
      box.className = 'player__fallback';
      var p = document.createElement('p');
      p.textContent = 'This video opens in a new tab.';
      var a = document.createElement('a');
      a.className = 'btn btn--hot';
      a.href = watch; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = 'Watch ' + title;
      box.appendChild(p); box.appendChild(a);
      stage.appendChild(box);
    }
    cap.textContent = title;
    if (orig) {
      if (watch) {
        orig.hidden = false;
        orig.href = watch;
        orig.textContent = watch.indexOf('instagram') > -1 ? 'Open on Instagram' : 'Open in Google Drive';
      } else { orig.hidden = true; }
    }
    lastFocus = card;
    if (lenis) lenis.stop();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    if (canAnimate) {
      M.animate(dlg, { opacity: [0, 1], scale: [0.96, 1], y: [16, 0] }, { duration: 0.45, ease: EASE });
    }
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
