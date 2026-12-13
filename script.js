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
    calUrl: 'https://cal.com/sajid-ali/15min',  // paste your Cal.com link here, e.g. https://cal.com/yourname/intro. Empty = booking buttons stay hidden.
    ga4: 'G-D3XHE0Z97M'                                   // Google Analytics 4 Measurement ID, e.g. 'G-AB12CD34EF'. Empty = no analytics.
  };

  /* ── analytics (Google Analytics 4) ──
     Loads only when CONFIG.ga4 is set. Counts visits on its own, and these
     clicks as events: whatsapp_click, book_call_click, email_click,
     footage_submit, video_open, social_click. */
  var logEvent = function () {};
  if (/^G-[A-Z0-9]+$/.test(CONFIG.ga4)) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', CONFIG.ga4);
    var ga = document.createElement('script');
    ga.async = true;
    ga.src = 'https://www.googletagmanager.com/gtag/js?id=' + CONFIG.ga4;
    document.head.appendChild(ga);
    logEvent = function (name, params) { try { window.gtag('event', name, params || {}); } catch (e) {} };
    document.addEventListener('click', function (e) {
      var el = e.target.closest && e.target.closest('a, button');
      if (!el) return;
      var sec = el.closest('section, header, footer'); var where = sec ? (sec.id || sec.className.split(' ')[0]) : 'page';
      if (el.hasAttribute('data-wa')) logEvent('whatsapp_click', { location: where });
      else if (el.hasAttribute('data-cal')) logEvent('book_call_click', { location: where });
      else if (el.hasAttribute('data-mail') || el.id === 'send-mail') logEvent('email_click', { location: where });
      else if (el.classList.contains('card')) logEvent('video_open', { video: el.getAttribute('data-title') || '' });
      else if (/\bme\b/.test(el.rel || '')) logEvent('social_click', { network: el.textContent.trim() });
    }, true);
  }

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var M = window.Motion;
  var canAnimate = !!(M && M.animate && M.inView && M.scroll) && !reduce;
  // If animation is unavailable, everything stays visible (CSS fallback).
  if (!canAnimate) root.classList.add('nomotion');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var EASE = [0.2, 0.7, 0.2, 1];
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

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

  /* ── page timecode + playhead bar ── */
  var bar = $('#bar'), tc = $('#tc'), dockUpdate = null;
  function setProgress(p) {
    p = clamp(p, 0, 1);
    if (dockUpdate) dockUpdate(p);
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

  /* ── split a heading into words, each inside its own mask ── */
  function splitWords(el) {
    if (el.__words) return el.__words;
    var label = el.innerHTML.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    el.setAttribute('aria-label', label);
    var words = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
            var i = document.createElement('span'); i.textContent = part;
            w.appendChild(i); frag.appendChild(w); words.push(i);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') { walk(n); }
      });
    })(el);
    el.classList.add('is-split');
    el.__words = words;
    return words;
  }

  /* ── rotating role in the hero label ── */
  function roleRotator() {
    var role = $('#role'); if (!role) return;
    var reel = $('.role__reel', role), words = $$('.role__w', reel);
    var n = words.length - 1, idx = 0, lh = 0;
    var widthOf = function (i) { return words[i].getBoundingClientRect().width; };
    function start() {
      lh = words[0].getBoundingClientRect().height;
      role.style.width = widthOf(0) + 'px';
      setInterval(function () {
        if (document.hidden) return;
        idx++;
        M.animate(reel, { y: -idx * lh }, { duration: 0.7, ease: EASE, onComplete: function () {
          if (idx >= n) { idx = 0; reel.style.transform = 'translateY(0px)'; }
        } });
        M.animate(role, { width: widthOf(idx) + 'px' }, { duration: 0.7, ease: EASE });
      }, 2400);
    }
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(start);
  }

  /* ── scrolling ticker: speeds up with page scroll ── */
  function ticker() {
    var tk = $('.ticker__track'); if (!tk) return;
    tk.style.animation = 'none';
    var x = 0, lastY = window.scrollY, vel = 0;
    (function loop() {
      var y = window.scrollY, d = Math.abs(y - lastY); lastY = y;
      vel += (d - vel) * 0.12;
      x -= 0.7 + Math.min(vel, 70) * 0.3;
      var half = tk.scrollWidth / 2;
      if (-x >= half) x += half;
      tk.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
      requestAnimationFrame(loop);
    })();
  }

  var animate, inView, stagger;
  if (canAnimate) {
    animate = M.animate; inView = M.inView; stagger = M.stagger;

    /* ── hero entrance ── */
    var heroLabel = $('.hero__label'), heroH = $('.hero__h'), phones = $$('.phone'), heroFoot = $('.hero__foot');
    var hw = splitWords(heroH);
    animate(heroLabel, { opacity: [0, 1], y: [10, 0] }, { duration: 0.7, ease: EASE });
    animate(hw, { y: ['115%', '0%'] }, { duration: 0.85, delay: stagger(0.05, { startDelay: 0.05 }), ease: EASE });
    animate(phones, { opacity: [0, 1], y: [140, 0] }, { duration: 1.3, delay: stagger(0.13, { startDelay: 0.1 }), ease: EASE });
    animate(heroFoot, { opacity: [0, 1], y: [24, 0] }, { duration: 0.6, delay: 0.35, ease: EASE });
    roleRotator();
    ticker();

    /* ── hero parallax and pointer tilt ── */
    var hero = $('.hero');
    var phonesWrap = $('.phones');
    if (hero && M.scroll) {
      M.scroll(animate(heroH, { '--py': ['0px', '-36px'] }, { ease: 'linear' }), { target: hero, offset: ['start start', 'end start'] });
      M.scroll(animate(phonesWrap, { '--py': ['0px', '-70px'] }, { ease: 'linear' }), { target: hero, offset: ['start start', 'end start'] });
    }
    if (hero && finePointer) {
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        phonesWrap.style.setProperty('--mx', (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
        phonesWrap.style.setProperty('--my', (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
      });
      hero.addEventListener('pointerleave', function () {
        phonesWrap.style.setProperty('--mx', 0); phonesWrap.style.setProperty('--my', 0);
      });
    }

    /* ── magnetic buttons ── */
    if (finePointer) {
      $$('.btn').forEach(function (b) {
        b.addEventListener('pointermove', function (e) {
          var r = b.getBoundingClientRect();
          var dx = (e.clientX - (r.left + r.width / 2)) * 0.22, dy = (e.clientY - (r.top + r.height / 2)) * 0.34;
          b.style.translate = dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px';
        });
        b.addEventListener('pointerleave', function () { b.style.translate = '0px 0px'; });
      });
    }

    /* ── headings: words rise out of masks ── */
    $$('[data-split]').forEach(function (h) {
      if (h === heroH) return;
      var words = splitWords(h);
      inView(h, function () {
        animate(words, { y: ['115%', '0%'] }, { duration: 0.95, delay: stagger(0.06), ease: EASE });
      }, { amount: 0.4 });
    });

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
    }, { amount: 0.12, margin: '0px 0px -6% 0px' });


    /* ── stats: border lines draw, numbers rise out of a mask, graph bars grow ── */
    $$('.stat').forEach(function (st, i) {
      var line = document.createElement('span');
      line.className = 'stat__line'; line.setAttribute('aria-hidden', 'true');
      st.appendChild(line);
      line.style.transform = 'scaleX(0)';
      var n = $('.stat__n', st);
      if (n) n.firstElementChild && (n.firstElementChild.style.display = 'inline-block');
      inView(st, function () {
        animate(line, { transform: ['scaleX(0)', 'scaleX(1)'] }, { duration: 1.1, delay: i * 0.1, ease: EASE });
        if (n) animate(n.children[0], { y: ['105%', '0%'] }, { duration: 1.0, delay: 0.1 + i * 0.1, ease: EASE });
      }, { amount: 0.5 });
    });
    var chartEl = $('#chart');
    if (chartEl) {
      inView(chartEl, function () {
        animate($$('.bars__t i', chartEl), { transform: ['scaleX(0)', 'scaleX(1)'] }, { duration: 1.3, delay: stagger(0.18, { startDelay: 0.3 }), ease: EASE });
      }, { amount: 0.4 });
    }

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

  /* ============================================================
     WORK: horizontal reel of cuts
     ============================================================ */
  var track = $('#track'), grid = $('#grid'), items = $$('#grid > li');
  var prog = $('#track-prog'), prevB = $('#prev'), nextB = $('#next');
  var dragMoved = 0, down = false, sx = 0, sl = 0;

  $$('.card').forEach(function (card) {
    card.addEventListener('click', function (e) {
      if (dragMoved > 5) { e.preventDefault(); return; }
      openPlayer(card);
    });
  });

  function updateNav() {
    var vw = track.clientWidth, sw = track.scrollWidth, max = sw - vw;
    var frac = clamp(vw / sw, 0.05, 1), p = max > 0 ? track.scrollLeft / max : 0;
    prog.style.width = (frac * 100) + '%';
    prog.style.transform = 'translateX(' + (p * (1 / frac - 1) * 100) + '%)';
    prevB.disabled = track.scrollLeft < 4;
    nextB.disabled = track.scrollLeft > max - 4;
  }
  function scrollReel(dir) {
    track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' });
  }
  prevB.addEventListener('click', function () { scrollReel(-1); });
  nextB.addEventListener('click', function () { scrollReel(1); });
  track.addEventListener('scroll', updateNav, { passive: true });

  /* drag the reel with a mouse (touch scrolls natively) */
  track.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = true; sx = e.clientX; sl = track.scrollLeft; dragMoved = 0;
  });
  window.addEventListener('pointermove', function (e) {
    if (!down) return;
    var dx = e.clientX - sx;
    if (Math.abs(dx) > 5) { dragMoved = Math.abs(dx); track.classList.add('is-drag'); }
    if (track.classList.contains('is-drag')) track.scrollLeft = sl - dx;
  });
  window.addEventListener('pointerup', function () {
    if (!down) return;
    down = false; track.classList.remove('is-drag');
    setTimeout(function () { dragMoved = 0; }, 0);
  });

  /* filter chips */
  var chips = $$('.chip');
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
      track.scrollLeft = 0;
      updateNav();
      if (canAnimate) animate(shown, { opacity: [0, 1], y: [18, 0] }, { duration: 0.5, delay: stagger(0.05), ease: EASE });
    });
  });
  window.addEventListener('resize', updateNav);
  updateNav();
  if (canAnimate) {
    inView(track, function () {
      animate(items, { opacity: [0, 1], x: [70, 0] }, { duration: 0.9, delay: stagger(0.07), ease: EASE });
    }, { amount: 0.25 });
  }

  /* ============================================================
     SITE TIMELINE: the whole page is one sequence.
     Sections are clips, scroll moves the playhead, drag it to scrub.
     ============================================================ */
  var dock = $('#dock'), dockMain = $('#dock-main'), dockClips = $('#dock-clips'), dockRuler = $('#dock-ruler'), dockWave = $('#dock-wave');
  var dockPh = $('#dock-ph'), dockTc = $('#dock-tc');
  var SECS = [
    ['Intro', '.hero', '#8fa0ff'], ['Story', '#story', '#d9a8ff'], ['Work', '#work', '#b58cff'], ['Receipts', '#proof', '#ffb454'], ['Services', '#services', '#3fd0b0'],
    ['Process', '#process', '#ff7a6b'], ['Start', '#starter', '#ff86d8'], ['About', '#about', '#6fb7ff'], ['Contact', '#contact', '#c7e86b']
  ];
  var secs = [], TOTAL = 60, activeSec = null;

  function seededRand(seed) { var s = seed; return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  function buildWave() {
    var r = seededRand(7), n = 220, env = 0.5, out = '<svg viewBox="0 0 ' + n * 3 + ' 18" preserveAspectRatio="none">';
    for (var i = 0; i < n; i++) {
      env = clamp(env + (r() - 0.5) * 0.7, 0.12, 1);
      var h = Math.max(1.5, env * 17);
      out += '<rect x="' + i * 3 + '" y="' + ((18 - h) / 2).toFixed(1) + '" width="1.6" height="' + h.toFixed(1) + '" fill="#41c99a"/>';
    }
    dockWave.innerHTML = out + '</svg>';
  }
  function dockTcOf(p) {
    var t = clamp(p, 0, 1) * TOTAL, m = Math.floor(t / 60), s = Math.floor(t % 60), f = Math.floor((t - Math.floor(t)) * 30);
    return '00:' + pad(m) + ':' + pad(s) + ':' + pad(f);
  }
  function maxScroll() { return Math.max(1, document.documentElement.scrollHeight - window.innerHeight); }
  function buildDock() {
    var max = maxScroll(), vh = window.innerHeight, prevP = 0;
    dockClips.innerHTML = '';
    secs = SECS.map(function (d, i) {
      var el = $(d[1]);
      var y = i === 0 ? 0 : el.getBoundingClientRect().top + window.scrollY;
      var p = i === 0 ? 0 : clamp((y - vh * 0.45) / max, prevP + 0.01, 0.99);
      prevP = p;
      return { name: d[0], el: el, y: y, p: p, color: d[2] };
    });
    secs.forEach(function (s, i) {
      var end = i < secs.length - 1 ? secs[i + 1].p : 1;
      var c = document.createElement('div');
      c.className = 'dock__clip';
      c.style.cssText = 'left:' + (s.p * 100) + '%;width:calc(' + ((end - s.p) * 100) + '% - 3px);--c:' + s.color;
      c.textContent = s.name;
      dockClips.appendChild(c);
      s.clip = c;
      /* keep each section's on-page timecode in step with the timeline */
      var label = s.el && s.el.querySelector('.label');
      if (label && i > 0) {
        label.innerHTML = label.innerHTML.replace(/^\s*\d\d:\d\d/, '00:' + pad(Math.round(s.p * TOTAL)));
      }
    });
    dockRuler.innerHTML = '';
    for (var k = 0; k <= 6; k++) {
      var sp = document.createElement('span');
      sp.style.left = (k / 6 * 100) + '%';
      sp.textContent = k === 6 ? '01:00' : '00:' + pad(k * 10);
      dockRuler.appendChild(sp);
    }
    if (!dockWave.firstChild) buildWave();
    activeSec = null;
    updateDock(clamp(window.scrollY / max, 0, 1));
  }
  function updateDock(p) {
    if (!dock || !secs.length) return;
    dockPh.style.setProperty('--x', (p * dockMain.clientWidth) + 'px');
    dockTc.textContent = dockTcOf(p);
    var on = null;
    for (var i = 0; i < secs.length; i++) { if (p >= secs[i].p - 0.0001) on = secs[i]; }
    if (on && on !== activeSec) {
      if (activeSec) activeSec.clip.classList.remove('is-on');
      on.clip.classList.add('is-on'); activeSec = on;
    }
  }
  dockUpdate = updateDock;

  function scrollToY(y, immediate) {
    if (lenis) lenis.scrollTo(y, { immediate: !!immediate, duration: 1.2 });
    else window.scrollTo({ top: y, behavior: immediate || reduce ? 'auto' : 'smooth' });
  }
  /* drag to scrub the page; a plain click on a clip jumps to that section */
  var scrub = null;
  function pToX(e) { var r = dockMain.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width, 0, 1); }
  dockMain.addEventListener('pointerdown', function (e) {
    scrub = { x: e.clientX, moved: false, p: pToX(e) };
    if (dockMain.setPointerCapture) dockMain.setPointerCapture(e.pointerId);
  });
  dockMain.addEventListener('pointermove', function (e) {
    if (!scrub) return;
    if (!scrub.moved && Math.abs(e.clientX - scrub.x) > 4) scrub.moved = true;
    if (scrub.moved) scrollToY(pToX(e) * maxScroll(), true);
  });
  dockMain.addEventListener('pointerup', function () {
    if (!scrub) return;
    if (!scrub.moved) {
      var hit = null;
      secs.forEach(function (s, i) { var end = i < secs.length - 1 ? secs[i + 1].p : 1; if (scrub.p >= s.p && scrub.p <= end) hit = s; });
      if (hit) scrollToY(hit.y === 0 ? 0 : hit.y - 56, false);
    }
    scrub = null;
  });
  dockMain.addEventListener('pointercancel', function () { scrub = null; });

  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
    buildDock();
    if (canAnimate) animate(dock, { y: [90, 0], opacity: [0, 1] }, { duration: 0.9, delay: 1.1, ease: EASE });
  });
  window.addEventListener('load', buildDock);
  window.addEventListener('resize', buildDock);
  if (window.ResizeObserver) { new ResizeObserver(function () { buildDock(); }).observe(document.body); }


  /* ============================================================
     STORY: words light up as the page scrolls
     ============================================================ */
  (function story() {
    var sec = $('#story'), p = $('#story-p');
    if (!sec || !p || !canAnimate) return;
    var words = [];
    (function walk(node, key) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'sw'; w.textContent = part;
            frag.appendChild(w); words.push(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) { walk(n); }
      });
    })(p);
    M.scroll(function (v) {
      var lit = Math.round(clamp((v - 0.12) / 0.62, 0, 1) * words.length);
      words.forEach(function (w, i) { w.classList.toggle('on', i < lit); });
    }, { target: sec, offset: ['start start', 'end end'] });
  })();

  /* ============================================================
     HOW I EDIT: one plain video. Scroll moves to the next step, and a mouse
     pointer drops that edit onto it. The last step is the finished Reel.
     ============================================================ */
  (function how() {
    var sec = $('#process'); if (!sec || !canAnimate) return;
    var steps = $$('.how__step', sec), cur = -1, run = 0;
    var stage = $('#stage'), vid = $('#stage-vid'), ptr = $('#ptr'), rip = $('#ripple'), cap = $('.stage__cap', sec);
    var drops = $$('.drop', sec), phone = $('.stage__phone', sec);
    var wave = $('.viz--wave', sec), stageWave = $('.stage__wave', sec), r = seededRand(11);
    function bars(el, n, min, span, step) {
      if (!el) return; var h = '';
      for (var i = 0; i < n; i++) h += '<i style="--h:' + Math.round(min + r() * span) + 'px;--d:' + (i * step).toFixed(2) + 's"></i>';
      el.innerHTML = h;
    }
    bars(wave, 48, 14, 50, 0.04); bars(stageWave, 30, 3, 14, 0.05);
    var captions = ['Your clip, as it arrives', 'Hook in the first second', 'Hook in the first second', 'Hook in the first second', 'Hook in the first second'];
    var targets = [[0.5, 0.5], [0.5, 0.62], [0.5, 0.38], [0.5, 0.84], [0.5, 0.9]];

    function geo(i) {
      var sw = stage.clientWidth, sh = stage.clientHeight;
      var pl = phone.offsetLeft, pt = phone.offsetTop, pw = phone.offsetWidth, ph = phone.offsetHeight;
      var cw = drops[i].offsetWidth || 50, chh = drops[i].offsetHeight || 24;
      var home = { x: Math.max(2, pl * 0.5 - cw * 0.5), y: sh * (0.12 + i * 0.17) };
      var tg = { x: pl + pw * targets[i][0] - cw / 2, y: pt + ph * targets[i][1] - chh / 2 };
      return { home: home, tg: tg, ox: cw * 0.35, oy: chh * 0.4 };
    }
    function put(el, x, y, o, s) { animate(el, { x: x, y: y, opacity: o, scale: s == null ? 1 : s }, { duration: 0 }); }
    function pulse(x, y) {
      put(rip, x, y, 0.9, 0.3);
      animate(rip, { scale: [0.3, 1.5], opacity: [0.9, 0] }, { duration: 0.6, ease: 'easeOut' });
    }
    function look(i) {
      stage.setAttribute('data-s', i);
      cap.textContent = captions[i];
    }
    function play(i, back) {
      var t = ++run, g = geo(i);
      drops.forEach(function (d, k) { if (k !== i) put(d, 0, 0, 0); });
      if (back || cur < 0) {
        look(i);
        put(drops[i], 0, 0, 0);
        put(ptr, g.tg.x + g.ox, g.tg.y + g.oy, 0);
        return;
      }
      look(Math.max(0, i - 1));
      put(drops[i], g.home.x, g.home.y, 0, 1);
      /* the pointer always enters from the left edge, grabs the chip, then carries it across to the video */
      put(ptr, Math.max(-24, g.home.x - 90), g.home.y + g.oy + 6, 0);
      animate(ptr, { x: g.home.x + g.ox, y: g.home.y + g.oy, opacity: 1 }, { duration: 0.7, ease: EASE });
      var later = function (ms, fn) { setTimeout(function () { if (t === run) fn(); }, ms); };
      later(520, function () { animate(drops[i], { opacity: 1 }, { duration: 0.2 }); });
      later(700, function () { pulse(g.home.x + g.ox, g.home.y + g.oy); animate(ptr, { scale: [1, 0.85, 1] }, { duration: 0.25 }); });
      later(860, function () {
        animate(drops[i], { x: g.tg.x, y: g.tg.y, scale: 0.9 }, { duration: 0.8, ease: EASE });
        animate(ptr, { x: g.tg.x + g.ox, y: g.tg.y + g.oy }, { duration: 0.8, ease: EASE });
      });
      later(1740, function () {
        pulse(g.tg.x + g.ox, g.tg.y + g.oy);
        animate(drops[i], { opacity: 0, scale: 0.6 }, { duration: 0.3 });
        look(i);
      });
      later(2200, function () { animate(ptr, { opacity: 0 }, { duration: 0.35 }); });
    }
    function set(i) {
      if (i === cur) return;
      var back = i < cur;
      steps.forEach(function (el, k) { el.classList.toggle('is-on', k === i); });
      play(i, back);
      cur = i;
    }
    cur = 0; steps[0].classList.add('is-on'); look(0);
    var g0 = geo(0); put(ptr, g0.home.x, g0.home.y, 0);
    /* If the pinned scene cannot fit the screen (short landscape phones, tiny windows),
       fall back to a normal scrolling layout with every step open. */
    var pinEl = $('.how__pin', sec), grid = $('.how__grid', sec);
    function fit() {
      sec.classList.toggle('how-flow', false);
      var open = $('.how__step.is-on .how__body', sec), tall = 0;
      $$('.how__body > div', sec).forEach(function (b) { tall = Math.max(tall, b.scrollHeight); });
      var need = grid.offsetHeight - (open ? open.offsetHeight : 0) + tall + (parseFloat(getComputedStyle(pinEl).paddingTop) || 0) + 8;
      if (need > pinEl.clientHeight) sec.classList.toggle('how-flow', true);
    }
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(fit);
    window.addEventListener('load', fit); window.addEventListener('resize', fit);
    var flowIdx = function () {
      var sb = stage.getBoundingClientRect().bottom, idx = 0;
      steps.forEach(function (el, k) { if (el.getBoundingClientRect().top < sb + 36) idx = k; });
      return idx;
    };
    window.addEventListener('scroll', function () { if (sec.classList.contains('how-flow')) set(flowIdx()); }, { passive: true });
    var playing = false, intro = false;
    M.scroll(function (v) {
      var on = v > 0.005 && v < 0.995;
      if (on && !intro) { intro = true; if (clamp(Math.floor((v - 0.03) / 0.19), 0, 4) === 0) play(0, false); }
      if (vid && on !== playing) {
        playing = on;
        if (on) { if (!vid.src) vid.src = vid.getAttribute('data-src'); var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {}); } else { vid.pause(); }
      }
      if (!sec.classList.contains('how-flow')) set(clamp(Math.floor((v - 0.03) / 0.19), 0, steps.length - 1));
    }, { target: sec, offset: ['start start', 'end end'] });
  })();

  /* ============================================================
     3D TOOL TILES: real thickness, tilt with the pointer
     ============================================================ */
  (function tools() {
    $$('.tool__spin').forEach(function (spin) {
      var face = $('.tool__face', spin);
      for (var i = 1; i <= 8; i++) {
        var e = document.createElement('span');
        e.className = 'tool__edge';
        e.style.transform = 'translateZ(' + (9 - i * 2.2) + 'px)';
        spin.insertBefore(e, face);
      }
      if (!finePointer) return;
      var tile = spin.parentElement;
      tile.addEventListener('pointermove', function (ev) {
        var rc = tile.getBoundingClientRect();
        var x = (ev.clientX - rc.left) / rc.width - 0.5, y = (ev.clientY - rc.top) / rc.height - 0.5;
        spin.style.animation = 'none';
        spin.style.transform = 'rotateX(' + (-y * 50).toFixed(1) + 'deg) rotateY(' + (x * 70).toFixed(1) + 'deg)';
      });
      tile.addEventListener('pointerleave', function () { spin.style.animation = ''; spin.style.transform = ''; });
    });

    /* Scroll morph: the five logos start as one pile in the middle of the row,
       then fly out, spin and lock into their slots as the page scrolls. */
    var row = $('.tools__row'); if (!row || !canAnimate) return;
    var tiles = $$('.tool', row);
    var spinZ = [-140, 110, -90, 160, -120], spinY = [70, -80, 60, -70, 90];
    var eo = function (x) { return 1 - Math.pow(1 - x, 3); };
    var home = [];
    function measure() {
      tiles.forEach(function (t) { t.style.transform = 'none'; });
      var rr = row.getBoundingClientRect(), cx = rr.left + rr.width / 2, cy = rr.top + rr.height / 2;
      home = tiles.map(function (t) { var b = t.getBoundingClientRect(); return { x: cx - (b.left + b.width / 2), y: cy - (b.top + b.height / 2) }; });
    }
    function paint(v) {
      tiles.forEach(function (t, k) {
        var p = eo(clamp((v - k * 0.06) / 0.6, 0, 1)), q = 1 - p, h = home[k] || { x: 0, y: 0 };
        t.style.transform = 'translate3d(' + (h.x * q).toFixed(1) + 'px,' + (h.y * q).toFixed(1) + 'px,0) rotateZ(' + (spinZ[k] * q).toFixed(1) + 'deg) rotateY(' + (spinY[k] * q).toFixed(1) + 'deg) scale(' + (0.35 + 0.65 * p).toFixed(3) + ')';
        t.style.opacity = clamp(p * 2.2, 0, 1).toFixed(2);
        t.style.filter = q > 0.02 ? 'blur(' + (q * 7).toFixed(1) + 'px)' : '';
        var name = $('.tool__name', t); if (name) name.style.opacity = clamp((p - 0.7) / 0.3, 0, 1).toFixed(2);
        var landed = p >= 1; if (landed !== t.classList.contains('is-landed')) t.classList.toggle('is-landed', landed);
      });
    }
    measure(); paint(0);
    window.addEventListener('resize', function () { measure(); paint(lastV); });
    var lastV = 0;
    M.scroll(function (v) { lastV = v; paint(v); }, { target: row, offset: ['start 92%', 'start 38%'] });
  })();

  /* ============================================================
     3D PHONE: Three.js, loaded only when the section is near.
     Spins with the scroll, tilts with the pointer, plays nothing heavy.
     Falls back to a still phone (no WebGL, reduced motion, data saver).
     ============================================================ */
  (function phone3d() {
    var box = $('#p3d'); if (!box || !canAnimate) return;
    var saver = navigator.connection && navigator.connection.saveData;
    if (saver || !('IntersectionObserver' in window)) return;
    var started = false;
    var boot = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting || started) return;
      started = true; boot.disconnect();
      import('./vendor/three.module.min.js').then(function (T) { try { build(T); } catch (e) {} }, function () {});
    }, { rootMargin: '800px 0px' });
    boot.observe(box);

    function build(T) {
      var holder = $('.p3d__stage', box);
      var renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = T.SRGBColorSpace;
      renderer.domElement.className = 'p3d__cv';
      holder.appendChild(renderer.domElement);
      var scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 0.1, 50);

      scene.add(new T.AmbientLight(0xffffff, 1.1));
      var key = new T.DirectionalLight(0xffffff, 2.4); key.position.set(-3, 4, 5); scene.add(key);
      var rim = new T.DirectionalLight(0x6f84ff, 3); rim.position.set(4, 1, -3); scene.add(rim);
      var fill = new T.DirectionalLight(0xffffff, 0.7); fill.position.set(3, -2, 4); scene.add(fill);

      function rr(w, h, r) {
        var s = new T.Shape(), x = -w / 2, y = -h / 2;
        s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
        s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
        s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
        return s;
      }
      var W = 1.12, H = 2.3, D = 0.16, phone = new T.Group();
      var bodyGeo = new T.ExtrudeGeometry(rr(W, H, 0.2), { depth: D, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4, curveSegments: 16 });
      bodyGeo.translate(0, 0, -D / 2);
      phone.add(new T.Mesh(bodyGeo, new T.MeshStandardMaterial({ color: 0x1a1a20, metalness: 0.7, roughness: 0.34 })));

      var sw = W - 0.1, sh = H - 0.1, sg = new T.ShapeGeometry(rr(sw, sh, 0.16), 16);
      var pos = sg.attributes.position, uv = sg.attributes.uv;
      for (var i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + sw / 2) / sw, (pos.getY(i) + sh / 2) / sh);
      var tex = new T.TextureLoader().load('img/thumbs/01.webp', function () { frame(); box.classList.add('is-3d'); });
      tex.colorSpace = T.SRGBColorSpace;
      var cover = (sw / sh) / (9 / 16);           /* crop the 9:16 still to the screen */
      tex.repeat.set(cover, 1); tex.offset.set((1 - cover) / 2, 0);
      var screen = new T.Mesh(sg, new T.MeshBasicMaterial({ map: tex }));
      screen.position.z = D / 2 + 0.034; phone.add(screen);
      var island = new T.Mesh(new T.ShapeGeometry(rr(0.3, 0.08, 0.04), 12), new T.MeshBasicMaterial({ color: 0x000000 }));
      island.position.set(0, sh / 2 - 0.1, D / 2 + 0.036); phone.add(island);

      /* back: camera plate and two lenses so the turn looks real */
      var plate = new T.Mesh(new T.ExtrudeGeometry(rr(0.5, 0.5, 0.11), { depth: 0.025, bevelEnabled: false }), new T.MeshStandardMaterial({ color: 0x2a2a33, metalness: 0.6, roughness: 0.4 }));
      plate.rotation.y = Math.PI; plate.position.set(0.26, H / 2 - 0.36, -(D / 2 + 0.03)); phone.add(plate);
      [[0.13, 0.09], [0.13, -0.11]].forEach(function (p) {
        var lens = new T.Mesh(new T.CylinderGeometry(0.095, 0.095, 0.04, 28), new T.MeshStandardMaterial({ color: 0x050507, metalness: 0.9, roughness: 0.15 }));
        lens.rotation.x = Math.PI / 2; lens.position.set(0.26 + p[0] - 0.13, H / 2 - 0.36 + p[1], -(D / 2 + 0.065)); phone.add(lens);
      });
      scene.add(phone);

      /* soft ground shadow */
      var sc = document.createElement('canvas'); sc.width = sc.height = 128;
      var g = sc.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
      gr.addColorStop(0, 'rgba(11,11,13,.55)'); gr.addColorStop(1, 'rgba(11,11,13,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      var shadow = new T.Mesh(new T.PlaneGeometry(2.6, 2.6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(sc), transparent: true, depthWrite: false }));
      shadow.rotation.x = -Math.PI / 2; shadow.position.y = -H / 2 - 0.35; scene.add(shadow);

      function size() {
        var w = holder.clientWidth || 1, h = holder.clientHeight || 1, a = w / h;
        renderer.setSize(w, h, false); cam.aspect = a;
        var dist = Math.max(5.7, 3.4 / a);        /* the phone always fits, even on a narrow screen */
        cam.position.set(0, 0.05, dist); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
      }
      size();
      if (window.ResizeObserver) new ResizeObserver(function () { size(); frame(); }).observe(holder);
      else window.addEventListener('resize', function () { size(); frame(); });

      var prog = 0.5, rot = 0, tx = 0, ty = 0, px = 0, py = 0, live = false, last = 0;
      M.scroll(function (v) { prog = v; }, { target: box, offset: ['start end', 'end start'] });
      if (finePointer) {
        box.addEventListener('pointermove', function (e) {
          var r = box.getBoundingClientRect();
          px = ((e.clientX - r.left) / r.width - 0.5) * 2; py = ((e.clientY - r.top) / r.height - 0.5) * 2;
        });
        box.addEventListener('pointerleave', function () { px = 0; py = 0; });
      }
      function frame(t) {
        t = t || performance.now();
        var target = (prog - 0.5) * Math.PI * 2.4;   /* faces you when the block is centred, spins through the rest */
        rot += (target - rot) * 0.09; tx += (px * 0.18 - tx) * 0.08; ty += (py * 0.1 - ty) * 0.08;
        phone.rotation.y = rot + tx; phone.rotation.x = 0.1 + ty;
        phone.position.y = Math.sin(t / 900) * 0.04;
        renderer.render(scene, cam);
      }
      function loop(t) { if (!live) return; frame(t); requestAnimationFrame(loop); }
      new IntersectionObserver(function (es) {
        var on = es[0].isIntersecting;
        if (on && !live) { live = true; requestAnimationFrame(loop); } else if (!on) { live = false; }
      }, { rootMargin: '100px 0px' }).observe(box);
      frame();
    }
  })();

  /* ============================================================
     VIDEO LOOPS: 2.6 second silent hooks play while a card is on screen
     ============================================================ */
  (function loops() {
    var vids = $$('.card__vid, .phone__vid');
    var saver = navigator.connection && navigator.connection.saveData;
    if (!vids.length || reduce || saver || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) {
          if (!v.src) v.src = v.getAttribute('data-src');
          var pr = v.play();
          if (pr && pr.then) pr.then(function () { v.classList.add('is-on'); }, function () {});
        } else { v.pause(); }
      });
    }, { threshold: 0.45 });
    vids.forEach(function (v) { io.observe(v); });
  })();

  /* ============================================================
     ONE INPUT: footage link -> WhatsApp (or email), nothing sent until they press send
     ============================================================ */
  (function send() {
    var form = $('#send'); if (!form) return;
    var input = $('#send-link'), mail = $('#send-mail');
    var msg = function () {
      var link = input.value.trim();
      return 'Hi Sajid, I want the 4-Reel starter project. Here is my footage: ' + (link || '(link coming)');
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var link = input.value.trim();
      if (!link) { input.classList.add('is-bad'); input.focus(); return; }
      input.classList.remove('is-bad');
      logEvent('footage_submit');
      window.open('https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(msg()), '_blank', 'noopener');
    });
    input.addEventListener('input', function () { input.classList.remove('is-bad'); });
    if (mail) mail.addEventListener('click', function () {
      mail.href = 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent('4-Reel starter project') + '&body=' + encodeURIComponent(msg() + '\n\nWhat the videos should do:\nA Reel I like:\nDeadline:');
    });
  })();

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
      var thumb = card.querySelector('.card__img');
      if (thumb) v.poster = thumb.currentSrc || thumb.src;
      v.src = file; v.controls = true; v.autoplay = true; v.playsInline = true; v.preload = 'auto';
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
})();
