/* Example app screens: every button drawn inside a phone now answers a tap.
 *
 * The pages draw the app in HTML so visitors can see it. Those drawings have
 * buttons in them (Book, Continue, Assign, Send bill...), and a button that
 * does nothing when you tap it feels broken. So:
 *   - on the homepage walkthrough, a button that leads somewhere in the app
 *     opens that screen (Search opens Explore, Message opens Chat, and so on)
 *   - rows you would pick in the app (a service, a time, a way to pay) get picked
 *   - anything else shows a short note that this is an example screen, with a
 *     link to get the app
 */
(function () {
    'use strict';

    var style = document.createElement('style');
    style.textContent =
        '.demo-tap { cursor: pointer; -webkit-tap-highlight-color: transparent; }' +
        '.demo-tap:active { opacity: 0.8; }' +
        '.demo-toast { position: fixed; left: 50%; bottom: max(20px, env(safe-area-inset-bottom)); z-index: 180; transform: translate(-50%, 16px);' +
        ' display: flex; align-items: center; gap: 14px; width: max-content; max-width: calc(100vw - 32px); padding: 12px 12px 12px 18px;' +
        ' border-radius: 16px; background: #0d2340; color: #fff; box-shadow: 0 14px 40px rgba(13, 35, 64, 0.32);' +
        ' font: 500 14px/1.4 var(--font-body, Inter, system-ui, sans-serif); opacity: 0; pointer-events: none;' +
        ' transition: opacity 0.22s ease, transform 0.22s ease; }' +
        '.demo-toast.show { opacity: 1; transform: translate(-50%, 0); pointer-events: auto; }' +
        '.demo-toast a { flex: none; padding: 9px 14px; border-radius: 999px; background: #fff; color: #0d2340; font-weight: 600; font-size: 13px; text-decoration: none; }' +
        '.demo-toast a:focus-visible { outline: 2px solid #86d3c6; outline-offset: 2px; }' +
        '@media (prefers-reduced-motion: reduce) { .demo-toast { transition: none; } }';
    document.head.appendChild(style);

    // where "Get the app" goes: the right store on a phone, the download section elsewhere
    var ua = navigator.userAgent || '';
    var isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var isAndroid = /Android/i.test(ua);
    function storeHref() {
        var a = document.querySelector(isIOS ? 'a.btn-store[href*="apps.apple.com"]' : isAndroid ? 'a.btn-store[href*="play.google.com"]' : null);
        return a ? a.href : '/#belong';
    }

    var toast = null, timer = null;
    function note(text) {
        if (!toast) {
            toast = document.createElement('div');
            toast.className = 'demo-toast';
            toast.setAttribute('role', 'status');
            toast.setAttribute('aria-live', 'polite');
            toast.innerHTML = '<span></span><a data-tt-track="demo_get_app">Get the app</a>';
            document.body.appendChild(toast);
            toast.addEventListener('mouseenter', function () { clearTimeout(timer); });
            toast.addEventListener('mouseleave', function () { hideSoon(2000); });
        }
        var link = toast.querySelector('a');
        link.href = storeHref();
        if (/^https?:/.test(link.href) && link.href.indexOf(location.host) === -1) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
        else { link.removeAttribute('target'); link.removeAttribute('rel'); }
        toast.firstChild.textContent = text || 'This is an example screen. Get Jovée Link to do it for real.';
        toast.classList.add('show');
        hideSoon(4200);
    }
    function hideSoon(ms) {
        clearTimeout(timer);
        timer = setTimeout(function () { if (toast) toast.classList.remove('show'); }, ms);
    }

    // the drawings: phones, tablets, the example salon website and the cards beside them
    var DEMO = '.dev, .phone, .site, .side-card, .lineup';
    // things drawn as buttons or fields
    var CONTROLS = [
        '.app-btn', '.float-btn', '.app-hd .app-circ', '.ch-hd .app-circ', '.hm-bell',
        '.fd-search', '.cu-search', '.ch-input', '.rf-code', '.lineup-more', '.site em',
        '.ps-search', '.ps-book-new', '.ps-chat-input', '.ps-btn-fill', '.ps-btn-line', '.phone-continue', '.phone-back',
        '.app-tabs > span', '.app-seg > span', '.app-chip'
    ].join(', ');
    // rows you pick from a list: a tap moves the selection
    var PICK = [
        ['.phone-svc', 'selected'], ['.sl-t:not(.off)', 'on'], ['.sl-day', 'on'], ['.pm-row', 'on'], ['.ar-sw', 'on'], ['.ci-langs > span', 'on']
    ];
    // homepage walkthrough: buttons that lead to another tab of the app
    var TOUR = [['.ps-search', 'explore'], ['.ps-book-new', 'explore'], ['.ps-btn-fill', 'bookings'], ['.ps-btn-line', 'chat']];

    function mark(root) {
        [].forEach.call(root.querySelectorAll(DEMO), function (d) {
            [].forEach.call(d.querySelectorAll(CONTROLS), function (el) { el.classList.add('demo-tap'); });
            PICK.forEach(function (p) { [].forEach.call(d.querySelectorAll(p[0]), function (el) { el.classList.add('demo-tap'); }); });
            // "See all" pills read as links
            [].forEach.call(d.querySelectorAll('.app-pill'), function (el) { if (/^see all$/i.test((el.textContent || '').trim())) el.classList.add('demo-tap'); });
        });
    }
    mark(document);

    document.addEventListener('click', function (e) {
        var t = e.target;
        if (!t || !t.closest) return;
        var demo = t.closest(DEMO);
        if (!demo) return;
        // the homepage walkthrough's own tabs keep working as they are
        if (t.closest('[data-tour]')) return;

        // 1. walkthrough shortcuts
        var tour = demo.closest('#app-tour') || (demo.id === 'app-tour' ? demo : null);
        if (tour) {
            for (var i = 0; i < TOUR.length; i++) {
                if (t.closest(TOUR[i][0])) {
                    var tab = tour.querySelector('[data-tour="' + TOUR[i][1] + '"]');
                    if (tab) { tab.click(); return; }
                }
            }
        }
        // 2. pick a row
        for (var k = 0; k < PICK.length; k++) {
            var row = t.closest(PICK[k][0]);
            if (row && demo.contains(row)) {
                var group = row.parentNode;
                [].forEach.call(group.children, function (c) { c.classList.remove(PICK[k][1]); });
                row.classList.add(PICK[k][1]);
                if (PICK[k][0] === '.phone-svc') note('Nice pick. Choose a time and book it in the Jovée Link app.');
                return;
            }
        }
        // 3. anything else drawn as a button
        if (t.closest(CONTROLS) || t.closest('.demo-tap')) note();
    });
})();
