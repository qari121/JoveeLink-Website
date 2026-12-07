(function () {
    'use strict';


    // ---------------------------------------------------------------
    // App prompt
    //
    // The try-on needs a camera, so a desktop visitor cannot actually use
    // the thing the site is selling. Offer the app: a QR to open it on a
    // phone, plus the store links. Shown once, then remembered — a prompt
    // that reappears on every page view is an ad, not a help.
    // ---------------------------------------------------------------
    // Styles live in /assets/v2/app-prompt.css (minified with the rest; index.html
    // does not load site.css, so the prompt brings its own stylesheet). It is only
    // fetched for visitors who have not closed the prompt yet, and the prompt waits
    // for it, so it never shows unstyled. The ?v= stamp follows this script's tag.
    var VER = (function () {
        var s = document.currentScript && document.currentScript.src;
        var m = s && s.match(/[?&]v=([^&]+)/);
        return m ? '?v=' + m[1] : '';
    })();
    var cssReady = null;
    function loadCss() {
        if (!cssReady) {
            cssReady = new Promise(function (resolve) {
                var link = document.createElement('link');
                link.rel = 'stylesheet';
                link.href = '/assets/v2/app-prompt.css' + VER;
                link.onload = function () { resolve(true); };
                link.onerror = function () { resolve(false); };   // no styles, no prompt: never show it unstyled
                document.head.appendChild(link);
            });
        }
        return cssReady;
    }

    var APP_PROMPT_KEY = 'jl_app_prompt_v1';
    var APP_STORE = 'https://apps.apple.com/us/app/jovee-link/id6755535426';
    var PLAY_STORE = 'https://play.google.com/store/apps/details?id=com.joveelink.app';

    function promptSeen() {
        try { return localStorage.getItem(APP_PROMPT_KEY) === 'dismissed'; }
        catch (e) { return false; }   // private mode: just show it
    }
    function rememberPrompt() {
        try { localStorage.setItem(APP_PROMPT_KEY, 'dismissed'); } catch (e) {}
    }

    function buildAppPrompt() {
        var backdrop = document.createElement('div');
        backdrop.className = 'app-prompt-backdrop';

        var box = document.createElement('div');
        box.className = 'app-prompt';
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', 'true');
        box.setAttribute('aria-labelledby', 'appPromptTitle');
        box.innerHTML =
            '<button class="app-prompt-close" aria-label="Close">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
            '</button>' +
            '<span class="eyebrow">Get the app</span>' +
            '<h2 id="appPromptTitle">Try it on your phone</h2>' +
            '<p>The try-on needs a camera, so it only really works on a phone. The app is where you book, too.</p>' +
            '<div class="app-prompt-body">' +
              '<div class=\"app-prompt-qr-wrap\">' +
                '<div class="app-prompt-qr"><img src="/assets/v2/qr-tryon.svg" alt="QR code linking to the Jov&eacute;e Link try-on" width="228" height="228"></div>' +
                '<span class="app-prompt-qr-cap">Scan to open it<br>on your phone</span>' +
              '</div>' +
              '<div style="flex:1;min-width:0">' +
                '<ul class="app-prompt-list">' +
                  '<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>Try a colour on your own hands</li>' +
                  '<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>See nail artists near you on a map</li>' +
                  '<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>Message them, book a time, pay afterwards</li>' +
                '</ul>' +
                '<div class="app-prompt-stores">' +
                  '<a href="' + APP_STORE + '" target="_blank" rel="noopener noreferrer" class="btn-store" data-tt-track="prompt_appstore" aria-label="Download on the App Store">' +
                    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>' +
                    '<span class="btn-store-text"><small>Download on the</small><strong>App Store</strong></span></a>' +
                  '<a href="' + PLAY_STORE + '" target="_blank" rel="noopener noreferrer" class="btn-store" data-tt-track="prompt_playstore" aria-label="Get it on Google Play">' +
                    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.609 1.814 13.792 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .609-.92zm10.89 10.893 2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.199 2.302 2.302a1 1 0 0 1 0 1.38l-2.302 2.302L15.395 12l2.303-2.492zM5.864 2.658l10.937 6.333-2.302 2.302L5.864 2.658z"/></svg>' +
                    '<span class="btn-store-text"><small>Get it on</small><strong>Google Play</strong></span></a>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<button class="app-prompt-later">Not now</button>';

        document.body.appendChild(backdrop);
        document.body.appendChild(box);

        var lastFocus = document.activeElement;
        function close() {
            backdrop.classList.remove('show');
            box.classList.remove('show');
            rememberPrompt();
            document.removeEventListener('keydown', onKey);
            setTimeout(function () {
                backdrop.remove();
                box.remove();
                if (lastFocus && lastFocus.focus) lastFocus.focus();
            }, 350);
        }
        function onKey(e) { if (e.key === 'Escape') close(); }

        box.querySelector('.app-prompt-close').addEventListener('click', close);
        box.querySelector('.app-prompt-later').addEventListener('click', close);
        backdrop.addEventListener('click', close);
        document.addEventListener('keydown', onKey);
        // tapping a store link is a conversion, not a dismissal — but the
        // visitor is done with the prompt either way
        box.querySelectorAll('a').forEach(function (a) {
            a.addEventListener('click', function () { rememberPrompt(); });
        });

        requestAnimationFrame(function () {
            backdrop.classList.add('show');
            box.classList.add('show');
            box.querySelector('.app-prompt-close').focus();
        });
    }

    if (!promptSeen()) {
        loadCss();
        // a beat after arrival, so it does not fight the page painting
        setTimeout(function () { loadCss().then(function (ok) { if (ok) buildAppPrompt(); }); }, 1400);
    }
})();
