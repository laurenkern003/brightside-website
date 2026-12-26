/* Brightside Cleaning NWA — site scripts (no dependencies, ~4KB) */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Header state on scroll + mobile CTA bar ---- */
  var header = document.querySelector('.site-header');
  var mobileCta = document.querySelector('.mobile-cta');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 40);
    if (mobileCta) mobileCta.classList.toggle('is-visible', y > window.innerHeight * 0.7);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---- Mobile menu ---- */
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('mobile-menu');
  function setMenu(open) {
    doc.classList.toggle('nav-open', open);
    document.body.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-hidden', String(!open));
    if (open) { var first = menu.querySelector('a'); if (first) first.focus({ preventScroll: true }); }
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && doc.classList.contains('nav-open')) { setMenu(false); toggle.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth > 900 && doc.classList.contains('nav-open')) setMenu(false); });
  }

  /* ---- Scroll reveal ---- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---- Images: fade out broken placeholders gracefully ---- */
  document.querySelectorAll('.media img').forEach(function (img) {
    function fail() { img.classList.add('is-missing'); }
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('loading') !== 'lazy') fail();
    img.addEventListener('error', fail);
  });

  /* ---- Smooth FAQ accordion (progressive enhancement on <details>) ---- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var summary = item.querySelector('summary');
    var body = item.querySelector('.faq-item__body');
    if (!summary || !body || reduceMotion) return;
    summary.addEventListener('click', function (e) {
      e.preventDefault();
      if (item.open) {
        body.animate([{ height: body.offsetHeight + 'px' }, { height: '0px' }], { duration: 450, easing: 'cubic-bezier(.25,.46,.3,1)' })
          .onfinish = function () { item.open = false; };
      } else {
        item.open = true;
        body.animate([{ height: '0px' }, { height: body.offsetHeight + 'px' }], { duration: 550, easing: 'cubic-bezier(.25,.46,.3,1)' });
      }
    });
  });

  /* ---- Conversion tracking: estimate & call clicks (works once Google Analytics / gtag is added) ---- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-cta], [data-call], [data-apply], [data-text], [data-gift], [data-book]');
    if (!el || typeof window.gtag !== 'function') return;
    if (el.hasAttribute('data-book')) {
      window.gtag('event', 'booking_click', { cta_location: el.getAttribute('data-book'), page_path: window.location.pathname, transport_type: 'beacon' });
      return;
    }
    if (el.hasAttribute('data-text') || el.hasAttribute('data-gift')) {
      var isText = el.hasAttribute('data-text');
      window.gtag('event', isText ? 'text_click' : 'gift_card_click', { cta_location: el.getAttribute(isText ? 'data-text' : 'data-gift'), page_path: window.location.pathname, transport_type: 'beacon' });
      return;
    }
    if (el.hasAttribute('data-apply')) {
      window.gtag('event', 'apply_click', { cta_location: el.getAttribute('data-apply'), page_path: window.location.pathname, transport_type: 'beacon' });
      return;
    }
    var isCall = el.hasAttribute('data-call');
    window.gtag('event', isCall ? 'phone_call_click' : 'estimate_request_click', {
      cta_location: el.getAttribute(isCall ? 'data-call' : 'data-cta'),
      page_path: window.location.pathname,
      transport_type: 'beacon'
    });
  });

  /* ---- Service checklists: filter by room ---- */
  document.querySelectorAll('[data-checklist]').forEach(function (cl) {
    var chips = cl.querySelectorAll('.cl-chip');
    var rooms = cl.querySelectorAll('.cl-room');
    cl.classList.add('is-interactive');
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var room = chip.getAttribute('data-room');
        chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
        cl.classList.toggle('is-filtered', room !== 'all');
        rooms.forEach(function (r) {
          var show = room === 'all' || r.getAttribute('data-room') === room;
          r.hidden = !show;
          if (show && !reduceMotion) r.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.25,.46,.3,1)' });
        });
      });
    });
  });

  /* ---- Compare table: differences first, toggle to all tasks ---- */
  document.querySelectorAll('[data-compare]').forEach(function (wrap) {
    var bar = wrap.previousElementSibling;
    var btn = bar && bar.querySelector('.cmp-toggle');
    var count = bar && bar.querySelector('.cmp-count');
    if (!btn) return;
    bar.classList.add('is-interactive');
    function set(diffOnly) {
      wrap.classList.toggle('is-diff', diffOnly);
      btn.textContent = btn.getAttribute(diffOnly ? 'data-diff-label' : 'data-all-label');
      btn.setAttribute('aria-pressed', String(!diffOnly));
      count.textContent = count.getAttribute(diffOnly ? 'data-diff' : 'data-all');
    }
    set(true);
    btn.addEventListener('click', function () { set(!wrap.classList.contains('is-diff')); });
  });

  /* ---- Lazy-load the Jobber estimate form when it nears the screen ---- */
  document.querySelectorAll('.jobber-lazy').forEach(function (box) {
    var loaded = false;
    function load() {
      if (loaded) return; loaded = true;
      var s = document.createElement('script');
      s.src = box.getAttribute('data-jobber-src');
      s.setAttribute('clienthub_id', box.getAttribute('data-clienthub-id'));
      s.setAttribute('form_url', box.getAttribute('data-form-url'));
      s.onload = function () { var l = box.querySelector('.jobber-lazy__loading'); if (l) l.remove(); };
      box.appendChild(s);
    }
    if ('IntersectionObserver' in window) {
      var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { load(); o.disconnect(); } }, { rootMargin: '600px 0px' });
      o.observe(box);
    } else { load(); }
  });

  /* ---- Footer year ---- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---- "Did you know?" estimate nudge (bottom corner, rotating messages + mini form) ---- */
  (function () {
    var box = document.querySelector('.nudge');
    if (!box || document.querySelector('main.page-request')) return;
    var store = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
                  set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };
    if (store.get('bs-nudge-closed')) return;

    var seg = (location.pathname.split('/')[1] || '');
    var city = 'Northwest Arkansas';
    if (/-ar$/.test(seg)) {
      city = seg.replace(/-ar$/, '').split('-').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ');
    }
    var local = city !== 'Northwest Arkansas';
    var r = box.getAttribute('data-rating'), n = box.getAttribute('data-reviews');
    var msgs = [
      ['Did you know?', 'Brightside is trusted ' + (local ? 'in ' + city : 'across Northwest Arkansas') + ' with a ' + r + ' Google rating from ' + n + ' families.'],
      ['The Recurring Care Reward', 'Commit to a recurring schedule and your second clean is 50% off.'],
      ['Fully protected', 'We\'re covered by workers\' comp and insurance, so your home is protected.'],
      ['We bring everything', 'We bring all the supplies and tools. Nothing needed from you.'],
      ['Vetted, always', 'Every cleaner comes with a clean background check.'],
      ['Same results, every time', 'We follow standardized checklists, so your home gets the same results every visit.'],
      ['Non-toxic, always', 'Every ' + (local ? city + ' ' : '') + 'home gets natural Branch Basics products, safe for kids and pets.'],
      ['Did you know?', '600+ Northwest Arkansas homes cleaned and counting.']
    ];

    var openBtn = box.querySelector('.nudge__open'), panel = box.querySelector('.nudge__panel');
    var kicker = box.querySelector('.nudge__kicker'), msg = box.querySelector('.nudge__msg');
    var copy = box.querySelector('.nudge__copy');
    var i = 0, shown = 0, timer = null, paused = false, isOpen = false;
    kicker.textContent = msgs[0][0]; msg.textContent = msgs[0][1];

    // Pre-select the service that matches the page being viewed
    var svcMap = { 'deep-cleaning': 'deep-clean', 'move-in-move-out-cleaning': 'move-in-out', 'post-construction-cleaning': 'post-construction' };
    var sub = location.pathname.split('/')[2] || '';
    if (svcMap[sub]) { var pre = box.querySelector('input[value="' + svcMap[sub] + '"]'); if (pre) pre.checked = true; }

    function swap() {
      if (paused || isOpen) return;
      shown++;
      // One full pass through the messages, then settle on the first one
      if (shown >= msgs.length) { clearInterval(timer); timer = null; }
      i = (i + 1) % msgs.length;
      if (reduceMotion) { kicker.textContent = msgs[i][0]; msg.textContent = msgs[i][1]; return; }
      copy.classList.add('is-fading');
      setTimeout(function () { kicker.textContent = msgs[i][0]; msg.textContent = msgs[i][1]; copy.classList.remove('is-fading'); }, 350);
    }
    function show() {
      if (box.classList.contains('is-in') || store.get('bs-nudge-closed')) return;
      box.hidden = false;
      requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('is-in'); }); });
      timer = setInterval(swap, 6500);
    }
    function setOpen(open) {
      isOpen = open;
      panel.hidden = !open;
      box.classList.toggle('is-open', open);
      openBtn.setAttribute('aria-expanded', String(open));
      if (open) { var first = panel.querySelector('input:checked') || panel.querySelector('input'); if (first) first.focus(); }
      else openBtn.focus();
    }
    function close() {
      store.set('bs-nudge-closed', '1');
      if (timer) clearInterval(timer);
      box.classList.remove('is-in');
      setTimeout(function () { box.hidden = true; }, reduceMotion ? 0 : 500);
    }

    openBtn.addEventListener('click', function () { setOpen(true); });
    box.querySelector('.nudge__close:not(.nudge__close--panel)').addEventListener('click', close);
    box.querySelector('.nudge__close--panel').addEventListener('click', function () { setOpen(false); });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen) setOpen(false); });
    ['mouseenter', 'focusin'].forEach(function (ev) { box.addEventListener(ev, function () { paused = true; }); });
    ['mouseleave', 'focusout'].forEach(function (ev) { box.addEventListener(ev, function () { paused = false; }); });

    // Appear after a short read or a bit of scrolling, whichever comes first
    var t = setTimeout(show, 9000);
    window.addEventListener('scroll', function onS() {
      if (window.scrollY > window.innerHeight * 0.9) { clearTimeout(t); show(); window.removeEventListener('scroll', onS); }
    }, { passive: true });

    // Step aside while the full estimate form is on screen
    var est = document.getElementById('estimate');
    if (est && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { box.classList.toggle('is-tucked', en[0].isIntersecting && !isOpen); }, { threshold: 0.15 }).observe(est);
    }
  })();

  /* ---- Estimate page: confirm the choice a visitor made before arriving ---- */
  (function () {
    var note = document.querySelector('.choice-note');
    if (!note) return;
    var q = new URLSearchParams(location.search);
    var svc = q.get('service'), freq = q.get('frequency');
    var freqs = { 'weekly': 'Weekly', 'bi-weekly': 'Bi-Weekly', 'monthly': 'Monthly' };
    var svcs = {
      'deep-clean': ['a deep clean', 'Choose Deep Clean in the form below and we’ll send your flat-rate estimate, usually within a day.'],
      'move-in-out': ['a move in/out clean', 'Choose Move In/Out in the form below and we’ll work around your move date.'],
      'post-construction': ['a post-construction clean', 'Choose Post-Construction in the form below and we’ll plan around your project timeline.']
    };
    var title, body;
    if (freqs[freq]) {
      title = 'You chose ' + freqs[freq].toLowerCase() + ' care.';
      body = 'Your second clean is 50% off. Select ' + freqs[freq].replace('-', '\u2011') + ' in the form below to lock it in.';
    } else if (svc === 'recurring') {
      title = 'You chose recurring care.';
      body = 'Your second clean is 50% off. Select weekly, bi-weekly or monthly in the form below to lock it in.';
    } else if (svcs[svc]) {
      title = 'You chose ' + svcs[svc][0] + '.';
      body = svcs[svc][1];
    } else return;
    var mark = document.createElement('span'); mark.className = 'choice-note__mark'; mark.setAttribute('aria-hidden', 'true'); mark.textContent = '✓';
    var txt = document.createElement('p'); var b = document.createElement('strong'); b.textContent = title;
    txt.appendChild(b); txt.appendChild(document.createTextNode(' ' + body));
    note.appendChild(mark); note.appendChild(txt); note.hidden = false;
  })();

  /* Before/after: soft crossfade, reveals the after photo when scrolled into view */
  (function () {
    var figs = document.querySelectorAll('[data-ba]');
    if (!figs.length) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var show = function (fig, state) {
      fig.setAttribute('data-state', state);
      fig.querySelector('.ba__layer--before').setAttribute('aria-hidden', state === 'before' ? 'false' : 'true');
      fig.querySelector('.ba__layer--after').setAttribute('aria-hidden', state === 'after' ? 'false' : 'true');
      Array.prototype.forEach.call(fig.querySelectorAll('[data-ba-show]'), function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-ba-show') === state ? 'true' : 'false');
      });
    };
    var io = (!reduce && 'IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var fig = en.target;
        setTimeout(function () { if (!fig.hasAttribute('data-touched')) show(fig, 'after'); }, 900);
      });
    }, { threshold: 0.6 }) : null;
    Array.prototype.forEach.call(figs, function (fig) {
      var toggle = fig.querySelector('.ba__toggle');
      toggle.hidden = false;
      fig.addEventListener('click', function (e) {
        var b = e.target.closest('[data-ba-show]');
        if (!b) return;
        fig.setAttribute('data-touched', '');
        show(fig, b.getAttribute('data-ba-show'));
      });
      if (io) { show(fig, 'before'); io.observe(fig); } else { show(fig, 'after'); }
    });
  })();
})();
