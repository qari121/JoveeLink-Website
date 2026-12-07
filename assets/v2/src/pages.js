// For clients / For artists pages: the section index.
// Desktop and tablets: the section names down the right edge, the one in view larger.
// Phones: small marks in the right margin, like the letters down the side of a phone's
// contact list. Tap them and the names open out beside your thumb; pick one, or press and
// slide and the page follows. A swipe that starts on the marks still scrolls the page.
(function () {
    'use strict';
    var root = document.documentElement, nav = document.querySelector('.nav');
    function navH() { return nav ? nav.offsetHeight : 0; }
    function measure() { root.style.setProperty('--nav-h', navH() + 'px'); }
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    var body = document.querySelector('.sal-body'), idx = document.getElementById('page-index');
    if (!body || !idx || !('IntersectionObserver' in window)) return;
    var list = idx.querySelector('.idx-list'), rail = idx.querySelector('.idx-rail');
    var links = [].slice.call(list.querySelectorAll('a'));
    var ticks = rail ? [].slice.call(rail.children) : [];
    var sections = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var n = links.length, current = -1, scrubbing = false, closeTimer = null, waved = false;
    var phone = window.matchMedia ? window.matchMedia('(max-width: 640px)') : { matches: false };
    function clamp(i) { return Math.max(0, Math.min(n - 1, i)); }
    // where a section's top should sit after a jump: under the bar on big screens. On phones the
    // bar gets out of the way for a jump (nav.js), so the section starts at the top of the screen
    function landing() { return phone.matches ? 0 : navH(); }

    function mark(i) {
        if (i === current) return;
        current = i;
        for (var k = 0; k < n; k++) {
            // the names either side grow a little, like the dock on a Mac
            var on = k === i, near = Math.abs(k - i) === 1;
            links[k].classList.toggle('is-on', on);
            links[k].classList.toggle('is-near', near);
            if (on) links[k].setAttribute('aria-current', 'true'); else links[k].removeAttribute('aria-current');
            if (ticks[k]) { ticks[k].classList.toggle('is-on', on); ticks[k].classList.toggle('is-near', near); }
        }
    }
    // the section in view is the last one whose top has passed a line a third of the way down
    // the screen (under the top bar), so the name changes as the next heading comes into view
    function pick() {
        if (scrubbing) return;
        var h = landing(), line = h + (window.innerHeight - h) * 0.3, at = 0;
        for (var k = 0; k < n; k++) {
            if (sections[k] && sections[k].getBoundingClientRect().top <= line) at = k;
        }
        mark(at);
    }
    var ticking = false;
    window.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () { ticking = false; pick(); });
    }, { passive: true });
    window.addEventListener('resize', pick);
    window.addEventListener('load', pick);
    pick();
    // the index shows only while the reader is among the features
    new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
            idx.classList.toggle('is-shown', e.isIntersecting);
            if (!e.isIntersecting) close();
            // once, the first time the marks come into view, a ripple runs down them
            if (e.isIntersecting && rail && !waved) {
                waved = true;
                ticks.forEach(function (t, k) { t.style.setProperty('--k', k); });
                rail.classList.add('is-wave');
                setTimeout(function () { rail.classList.remove('is-wave'); }, 1400);
            }
        });
    }, { rootMargin: '-35% 0px -35% 0px', threshold: 0 }).observe(body);

    // straight there, no smooth scroll, so the page keeps up with the finger
    function jump(i, arrive) {
        var t = sections[i];
        if (!t) return;
        // the header (nav.js) stays out of the way while the page jumps
        try { document.dispatchEvent(new CustomEvent('jl:jump')); } catch (err) {}
        var was = root.style.scrollBehavior;
        root.style.scrollBehavior = 'auto';
        window.scrollTo(0, Math.round(t.getBoundingClientRect().top + window.pageYOffset - landing()));
        root.style.scrollBehavior = was;
        mark(i);
        // a chosen section settles in, so the change of place reads as one move
        if (arrive && phone.matches) {
            t.classList.remove('is-arrive');
            void t.offsetWidth;
            t.classList.add('is-arrive');
        }
    }
    body.addEventListener('animationend', function (e) {
        if (e.animationName === 'sec-arrive' && e.target.closest) { var s = e.target.closest('.is-arrive'); if (s) s.classList.remove('is-arrive'); }
    });

    // Phones: the names panel. It opens with the touched section's name level with the finger.
    var PAD = 10, panelTop = 0, rowH = 30;
    function openAt(y, i) {
        var box = idx.getBoundingClientRect();
        // rows as tall as the screen allows, up to 30px, and never so tall that the panel
        // cannot be placed with the first or the last name level with its mark
        var pitch = ticks.length ? ticks[0].offsetHeight : 11;
        rowH = Math.max(16, Math.min(30, Math.floor((box.height / 2 + (n - 1) / 2 * pitch - PAD - 6) / (n - 0.5))));
        var h = n * rowH + 2 * PAD;
        var top = Math.max(6, Math.min(y - box.top - PAD - (i + 0.5) * rowH, box.height - h - 6));
        panelTop = box.top + top;
        idx.style.setProperty('--idx-row', rowH + 'px');
        list.style.top = Math.round(top) + 'px';
        idx.classList.add('is-open');
    }
    var touchRow = -1;
    function setTouchRow(i) {
        if (i === touchRow) return;
        if (links[touchRow]) links[touchRow].classList.remove('is-touch');
        touchRow = i;
        if (links[i]) links[i].classList.add('is-touch');
    }
    function close() { clearTimeout(closeTimer); setTouchRow(-1); idx.classList.remove('is-open'); }
    function closeSoon(ms) { clearTimeout(closeTimer); closeTimer = setTimeout(close, ms); }
    function tickAt(y) {
        var r = rail.getBoundingClientRect(), s = getComputedStyle(rail);
        var top = r.top + parseFloat(s.paddingTop), pitch = (r.height - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom)) / n;
        return clamp(Math.floor((y - top) / pitch));
    }
    function rowAt(y) {
        if (phone.matches) return clamp(Math.floor((y - panelTop - PAD) / rowH));
        // tablets: the names are always on screen, so take the nearest one
        var best = 0, dist = Infinity;
        links.forEach(function (a, k) { var r = a.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - y); if (d < dist) { dist = d; best = k; } });
        return best;
    }
    function setScrub(on) {
        scrubbing = on;
        idx.classList.toggle('is-scrub', on);
    }

    // One finger on the index.
    //   Tablets: the names are on screen, so a touch on a name goes there and a drag follows.
    //   Phones:  'pending'  finger down on the marks; too early to tell a press from a scroll
    //            'scroll'   it moved straight away: the reader is scrolling, the page has it
    //            'armed'    a press: the names are open, nothing has moved yet
    //            'scrub'    the finger slid to another name: the page follows it
    var mode = null, from = '', y0 = 0, row0 = -1, holdTimer = null, lastTouch = 0;
    // a touch is followed by make-believe mouse events: the mouse rules below ignore those
    function byTouch() { return Date.now() - lastTouch < 1200; }
    function start(e) {
        if (!e.touches || e.touches.length !== 1) return;
        lastTouch = Date.now();
        var y = e.touches[0].clientY;
        clearTimeout(closeTimer);
        clearTimeout(holdTimer);
        if (!phone.matches) {
            e.preventDefault();
            mode = 'scrub';
            setScrub(true);
            jump(rowAt(y));
            return;
        }
        y0 = y;
        if (idx.classList.contains('is-open') && list.contains(e.target)) {
            // the names are open: a finger on one is a choice
            e.preventDefault();
            from = 'list';
            mode = 'armed';
            row0 = rowAt(y);
            setTouchRow(row0);
            return;
        }
        // on the marks: wait a moment, so a swipe that starts here still scrolls the page
        from = 'rail';
        mode = 'pending';
        holdTimer = setTimeout(function () {
            if (mode !== 'pending') return;
            mode = 'armed';
            openAt(y0, tickAt(y0));
            row0 = rowAt(y0);
            setTouchRow(row0);
        }, 110);
    }
    function move(e) {
        if (!mode || !e.touches || !e.touches.length) return;
        var y = e.touches[0].clientY;
        if (mode === 'pending') {
            if (Math.abs(y - y0) > 6) { mode = 'scroll'; clearTimeout(holdTimer); }
            return;
        }
        if (mode === 'scroll') return;
        if (e.cancelable) e.preventDefault();
        var i = rowAt(y);
        if (mode === 'armed') {
            if (i === row0 && Math.abs(y - y0) < 8) return;
            mode = 'scrub';
            setScrub(true);
            setTouchRow(-1);
        }
        if (i !== current) jump(i);
    }
    function end(e) {
        clearTimeout(holdTimer);
        lastTouch = Date.now();
        var was = mode, cancelled = e && e.type === 'touchcancel';
        mode = null;
        if (!was) return;
        if (was === 'scrub') {
            setScrub(false);
            if (phone.matches) closeSoon(700);
        } else if (was === 'pending' && !cancelled) {
            // a tap on the marks: the names open and stay open
            openAt(y0, tickAt(y0));
        } else if (was === 'armed' && from === 'list' && !cancelled) {
            // a tap on a name: go there
            jump(row0, true);
            closeSoon(240);
        }
        if (was !== 'armed' || from === 'list') setTouchRow(-1);
    }
    idx.addEventListener('touchstart', start, { passive: false });
    idx.addEventListener('touchmove', move, { passive: false });
    idx.addEventListener('touchend', end);
    idx.addEventListener('touchcancel', end);
    // a touch anywhere else puts the names away
    document.addEventListener('touchstart', function (e) {
        if (idx.classList.contains('is-open') && !idx.contains(e.target)) close();
    }, { passive: true });
    // a mouse on a narrow window, and the keyboard
    if (rail) rail.addEventListener('mouseenter', function (e) { if (phone.matches && !byTouch()) { clearTimeout(closeTimer); openAt(e.clientY, tickAt(e.clientY)); } });
    list.addEventListener('mouseenter', function () { if (!byTouch()) clearTimeout(closeTimer); });
    idx.addEventListener('mouseleave', function () { if (phone.matches && !byTouch()) closeSoon(250); });
    list.addEventListener('click', function () { if (phone.matches) closeSoon(350); });
    list.addEventListener('focusin', function () {
        if (!phone.matches || idx.classList.contains('is-open')) return;
        var r = idx.getBoundingClientRect();
        openAt(r.top + r.height / 2, Math.max(0, current));
    });
    list.addEventListener('focusout', function () { if (phone.matches) closeSoon(250); });
    function onBreakpoint() { close(); list.style.top = ''; }
    if (phone.addEventListener) phone.addEventListener('change', onBreakpoint);
    else if (phone.addListener) phone.addListener(onBreakpoint);

    // Phones: "See everything it does" in the hero goes to the map; on wider screens, to the first section
    var more = document.querySelector('.sal-hero-more'), map = document.getElementById('one-app');
    var firstLink = document.querySelector('.idx a[href^="#"]'), firstSection = firstLink ? firstLink.getAttribute('href') : '#one-app';
    function aimMore() { if (more && map) more.setAttribute('href', phone.matches ? '#one-app' : firstSection); }
    aimMore();
    if (phone.addEventListener) phone.addEventListener('change', aimMore);
    else if (phone.addListener) phone.addListener(aimMore);

    // Phones: the "Everything your salon runs on" map opens a section the way an app opens a screen
    var eco = document.querySelector('.eco-grid');
    if (eco) eco.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href^="#"]');
        if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
        var id = a.getAttribute('href').slice(1), i = -1;
        sections.forEach(function (s, k) { if (s && s.id === id) i = k; });
        if (i < 0 || !phone.matches) return;
        e.preventDefault();
        jump(i, true);
    });
})();

// On phones each feature shows its first three points, with the rest behind a button
(function () {
    if (!window.matchMedia || !window.matchMedia('(max-width: 640px)').matches) return;
    [].forEach.call(document.querySelectorAll('.feat-copy .feat-list'), function (list, n) {
        var total = list.children.length;
        if (total < 5) return;
        if (!list.id) list.id = 'feat-points-' + n;
        list.classList.add('is-clipped');
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'feat-more';
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-controls', list.id);
        btn.innerHTML = '<span>Show all ' + total + '</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
        btn.addEventListener('click', function () {
            var open = list.classList.toggle('is-clipped') === false;
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
            btn.firstChild.textContent = open ? 'Show less' : 'Show all ' + total;
        });
        list.parentNode.insertBefore(btn, list.nextSibling);
    });
})();
// On phones the full list starts folded: one tap opens a group
if (window.matchMedia && window.matchMedia('(max-width: 640px)').matches) {
    [].forEach.call(document.querySelectorAll('details.spec-row'), function (d) { d.open = false; });
}
