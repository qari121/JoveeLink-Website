/* ---- Section links (/#community, #belong, ...) (moved from index.html) ---- */
(function() {
    'use strict';

    // Section links (/#community, #belong, ...): land on the section when
    // arriving from a link, then clear the #hash from the address bar so a
    // refresh starts at the top of the page instead of jumping back down.
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    function clearHash() {
        if (location.hash && history.replaceState) history.replaceState(null, '', location.pathname + location.search);
    }
    function scrollToHash() {
        if (!location.hash) return;
        var t = document.getElementById(location.hash.slice(1));
        if (t) t.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
    if (location.hash) {
        var landedHash = location.hash;
        var settle = function () { if (location.hash === landedHash) scrollToHash(); };
        settle();
        if (document.readyState === 'complete') {
            setTimeout(settle, 50);
        } else {
            window.addEventListener('load', function () { setTimeout(settle, 50); }, { once: true });
        }
        setTimeout(function () { settle(); clearHash(); }, 400);
    } else {
        window.scrollTo(0, 0);
    }
    // Same-page section links scroll smoothly without leaving #hash behind
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href^="#"], a[href^="/#"]');
        if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        var href = a.getAttribute('href');
        var id = href.slice(href.indexOf('#') + 1);
        if (href.charAt(0) === '/' && location.pathname !== '/' && location.pathname !== '/index.html') return;
        var t = id && document.getElementById(id);
        if (!t) return;
        e.preventDefault();
        t.scrollIntoView({ behavior: 'smooth', block: 'start' });
        clearHash();
    });

    // The header and the mobile menu live in nav.js

    // Booking phone: hide the scroll hint once the services list has been scrolled
    var svcList = document.querySelector('.phone-svc-list');
    var svcHint = document.getElementById('svcHint');
    if (svcList && svcHint) {
        svcList.addEventListener('scroll', function () {
            var atEnd = svcList.scrollTop + svcList.clientHeight >= svcList.scrollHeight - 8;
            svcHint.classList.toggle('is-hidden', svcList.scrollTop > 24 || atEnd);
        }, { passive: true });
    }

    // FAQ accordion: close others when one opens (optional, but nicer UX)
    document.querySelectorAll('.faq-item').forEach(function(item) {
        item.addEventListener('toggle', function() {
            if (item.open) {
                document.querySelectorAll('.faq-item').forEach(function(other) {
                    if (other !== item && other.open) other.open = false;
                });
            }
        });
    });

    // Reveal-on-scroll: only when IntersectionObserver exists, reveal early
    // (20% before entering) and never leave sections blank for long.
    var revealed = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
        document.documentElement.classList.add('js-reveal');
        var io = new IntersectionObserver(function(entries) {
            entries.forEach(function(e) {
                if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
            });
        }, { rootMargin: '0px 0px 20% 0px', threshold: 0 });
        revealed.forEach(function(el) { io.observe(el); });
        setTimeout(function () { revealed.forEach(function (el) { el.classList.add('in'); }); }, 1200);
    }

    // TikTok ClickButton tracking (parallels existing /api/tiktok-track relay)
    function ttGenId() {
        return 'evt_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
    }
    function ttReadCookie(name) {
        var m = document.cookie.match(new RegExp('(?:^|;\\s*)' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '=([^;]*)'));
        return m ? decodeURIComponent(m[1]) : null;
    }
    document.addEventListener('click', function(e) {
        var el = e.target.closest('[data-tt-track]');
        if (!el) return;
        var name = el.getAttribute('data-tt-track');
        var eventId = ttGenId();
        var props = { content_name: name, content_type: 'button', url: location.href };
        if (window.ttq && typeof window.ttq.track === 'function') {
            try { window.ttq.track('ClickButton', props, { event_id: eventId }); } catch (_) {}
        }
        try {
            fetch('/api/tiktok-track', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    event: 'ClickButton',
                    event_id: eventId,
                    properties: props,
                    url: location.href,
                    referrer: document.referrer || '',
                    ttp: ttReadCookie('_ttp'),
                    ttclid: new URLSearchParams(location.search).get('ttclid') || ttReadCookie('ttclid')
                }),
                keepalive: true
            }).catch(function() {});
        } catch (_) {}
    });
})();;

/* ---- Community preview panel (moved from index.html) ---- */
(function () {
    var panel = document.getElementById('community-preview');
    var tabs = document.querySelectorAll('.community-chips [data-topic]');
    if (!panel || !tabs.length) return;
    var posts = {
        art: { img1: ['assets/v2/img/nails-tortoiseshell.webp', 'Tortoiseshell nail art with gold foil accents'], img2: ['assets/v2/img/nails-3d-floral.webp', '3D white floral nail art with pearls'],
               avatar: 'assets/v2/img/avatar-client-southasian.webp', name: 'Priya S.', meta: 'Reviewed Maya R. · NoDa · 2h ago',
               body: 'Showed Maya a tortoiseshell photo from the community and she made it better than the picture. The gold foil is hand placed and people keep stopping me to ask where I went.',
               tag: 'Nail Art', kind: 'Client review', replies: '52 found this helpful' },
        gel: { img1: ['assets/v2/img/nails-builder-gel.webp', 'Sheer milky builder gel manicure'], img2: ['assets/v2/img/nails-cat-eye.webp', 'Emerald green cat eye gel nails'],
               avatar: 'assets/v2/img/avatar-client-auburn.webp', name: 'Elena M.', meta: 'Reviewed Linh T. · South End · 3h ago',
               body: 'Switched to builder gel with Linh after years of my natural nails breaking. Three weeks in, zero chips, and they finally look like my nails but better. She explained every step too.',
               tag: 'Gel Nails', kind: 'Client review', replies: '36 found this helpful' },
        french: { img1: ['assets/v2/img/nails-chrome-french.webp', 'Mirror chrome French tips on almond nails'], img2: ['assets/v2/img/nails-micro-french.webp', 'Micro French manicure with a thin gold line'],
               avatar: 'assets/v2/img/avatar-client-latina.webp', name: 'Camila R.', meta: 'Reviewed Destiny C. · Plaza Midwood · 5h ago',
               body: 'Booked Destiny for a chrome French before my sister’s wedding. Clean lines, no smudges at the cuticle, and the chrome still looks like glass two weeks later. Already rebooked.',
               tag: 'French Tips', kind: 'Client review', replies: '29 found this helpful' }
    };
    var q = function (k) { return panel.querySelector('[data-cp="' + k + '"]'); };
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function render(p) {
        [['img1', p.img1], ['img2', p.img2]].forEach(function (pair) {
            var el = q(pair[0]), src = pair[1][0];
            el.srcset = src.replace('.webp', '-360.webp') + ' 360w, ' + src + ' 640w';
            el.src = src; el.alt = pair[1][1];
        });
        q('avatar').src = p.avatar;
        q('name').textContent = p.name;
        q('meta').textContent = p.meta; q('body').textContent = p.body;
        q('tag').textContent = p.tag; q('kind').textContent = p.kind; q('replies').textContent = p.replies;
    }
    function select(tab) {
        var p = posts[tab.getAttribute('data-topic')]; if (!p) return;
        tabs.forEach(function (t) { t.setAttribute('aria-selected', t === tab ? 'true' : 'false'); });
        if (reduce) { render(p); return; }
        panel.classList.add('is-swapping');
        setTimeout(function () { render(p); panel.classList.remove('is-swapping'); }, 220);
        if (typeof window.ttq !== 'undefined' && window.ttq.track) { try { window.ttq.track('ClickButton', { content_name: 'community_topic_' + tab.getAttribute('data-topic') }); } catch (_) {} }
    }
    tabs.forEach(function (t) { t.addEventListener('click', function () { select(t); }); });
})();;

/* ---- App tour phone (moved from index.html) ---- */
(function () {
    var phone = document.getElementById('app-tour');
    if (!phone) return;
    var tabs = Array.prototype.slice.call(phone.querySelectorAll('[data-tour]'));
    var screens = phone.querySelectorAll('.ps');
    var dots = document.querySelectorAll('[data-tour-dot]');
    var order = ['home', 'explore', 'bookings', 'chat', 'profile'];
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var idx = 0, timer = null, paused = false;
    function show(name) {
        idx = order.indexOf(name); if (idx < 0) idx = 0;
        screens.forEach(function (s) { s.classList.toggle('is-active', s.getAttribute('data-screen') === name); });
        phone.setAttribute('data-screen', name);
        tabs.forEach(function (t) { var on = t.getAttribute('data-tour') === name; t.classList.toggle('active', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); });
        dots.forEach(function (d) { d.classList.toggle('is-active', d.getAttribute('data-tour-dot') === name); });
    }
    function next() { show(order[(idx + 1) % order.length]); }
    function start() { if (reduce || timer) return; timer = setInterval(function () { if (!paused) next(); }, 3800); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    tabs.forEach(function (t) {
        t.addEventListener('click', function () {
            show(t.getAttribute('data-tour'));
            stop(); setTimeout(start, 12000);
        });
    });
    phone.addEventListener('mouseenter', function () { paused = true; });
    phone.addEventListener('mouseleave', function () { paused = false; });
    phone.addEventListener('focusin', function () { paused = true; });
    phone.addEventListener('focusout', function () { paused = false; });
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) { if (e.isIntersecting) start(); else stop(); });
        }, { threshold: 0.4 });
        io.observe(phone);
    } else { start(); }
})();;
