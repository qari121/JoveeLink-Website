(function(){"use strict";var p=document.createElement("style");p.textContent=`/* ===================================================================
   APP PROMPT \u2014 shown shortly after arrival, once per visitor
   =================================================================== */
.app-prompt-backdrop {
    position: fixed;
    inset: 0;
    z-index: 200;
    background: rgba(13, 35, 64, 0.55);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.35s var(--ease, cubic-bezier(.4,0,.2,1));
}
.app-prompt-backdrop.show { opacity: 1; pointer-events: auto; }

.app-prompt {
    position: fixed;
    z-index: 201;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -46%) scale(0.98);
    width: min(560px, calc(100vw - 32px));
    background: var(--white, #ffffff);
    border-radius: var(--r-lg, 20px);
    box-shadow: 0 24px 64px rgba(13, 35, 64, 0.28);
    padding: var(--sp-10, 40px) var(--sp-10, 40px) var(--sp-8, 32px);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.35s var(--ease, cubic-bezier(.4,0,.2,1)), transform 0.35s var(--ease, cubic-bezier(.4,0,.2,1));
}
.app-prompt.show { opacity: 1; pointer-events: auto; transform: translate(-50%, -50%) scale(1); }

.app-prompt-close {
    position: absolute;
    top: 14px;
    right: 14px;
    width: 34px;
    height: 34px;
    border: 0;
    border-radius: 50%;
    background: var(--gray-50, #f5f5f5);
    color: var(--gray-700, #4d5157);
    cursor: pointer;
    display: grid;
    place-items: center;
    transition: background 0.2s var(--ease, cubic-bezier(.4,0,.2,1));
}
.app-prompt-close:hover { background: var(--gray-100, #dddedf); }
.app-prompt-close svg { width: 16px; height: 16px; }

.app-prompt .eyebrow { margin-bottom: var(--sp-3, 12px); }
.app-prompt h2 { font-size: 28px; line-height: 1.2; margin: 0 0 var(--sp-3, 12px); color: var(--brand-navy, #0d2340); }
.app-prompt p { color: var(--gray-700, #4d5157); margin: 0 0 var(--sp-6, 24px); font-size: 15px; }

.app-prompt-body { display: flex; gap: var(--sp-8, 32px); align-items: center; }
.app-prompt-qr {
    flex: none;
    width: 132px;
    padding: 10px;
    border: 1px solid var(--gray-100, #dddedf);
    border-radius: var(--r-md, 12px);
    background: var(--white, #ffffff);
}
.app-prompt-qr img { display: block; width: 100%; height: auto; }
.app-prompt-qr-cap {
    display: block;
    margin-top: 8px;
    font-size: 11px;
    line-height: 1.4;
    text-align: center;
    color: var(--gray-500, #7a7e84);
}
.app-prompt-stores { display: flex; flex-direction: column; gap: var(--sp-3, 12px); flex: 1; min-width: 0; }
.app-prompt-list { list-style: none; padding: 0; margin: 0 0 var(--sp-5, 20px); }
.app-prompt-list li {
    display: flex;
    gap: 9px;
    align-items: flex-start;
    font-size: 14px;
    color: var(--gray-700, #4d5157);
    margin-bottom: 7px;
}
.app-prompt-list svg { flex: none; width: 15px; height: 15px; margin-top: 3px; color: var(--brand-teal, #0d7568); }
.app-prompt-later {
    display: block;
    margin: var(--sp-5, 20px) auto 0;
    background: none;
    border: 0;
    color: var(--gray-500, #7a7e84);
    font-size: 13px;
    cursor: pointer;
    text-decoration: underline;
    text-underline-offset: 3px;
}
.app-prompt-later:hover { color: var(--gray-800, #383b40); }

/* The QR is only useful on a device that is not the phone you'd scan with. */
@media (max-width: 760px) {
    .app-prompt { padding: var(--sp-8, 32px) var(--sp-6, 24px) var(--sp-6, 24px); }
    .app-prompt h2 { font-size: 23px; }
    .app-prompt-body { display: block; }
    .app-prompt-qr-wrap { display: none; }
    .app-prompt-stores { flex-direction: column; }
}
@media (prefers-reduced-motion: reduce) {
    .app-prompt, .app-prompt-backdrop { transition: none; }
}`,document.head.appendChild(p);var a="jl_app_prompt_v1",l="https://apps.apple.com/us/app/jovee-link/id6755535426",d="https://play.google.com/store/apps/details?id=com.joveelink.app";function c(){try{return localStorage.getItem(a)==="dismissed"}catch{return!1}}function i(){try{localStorage.setItem(a,"dismissed")}catch{}}function m(){var o=document.createElement("div");o.className="app-prompt-backdrop";var e=document.createElement("div");e.className="app-prompt",e.setAttribute("role","dialog"),e.setAttribute("aria-modal","true"),e.setAttribute("aria-labelledby","appPromptTitle"),e.innerHTML='<button class="app-prompt-close" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button><span class="eyebrow">Get the app</span><h2 id="appPromptTitle">Try it on your phone</h2><p>The try-on needs a camera, so it only really works on a phone. The app is where you book, too.</p><div class="app-prompt-body"><div class="app-prompt-qr-wrap"><div class="app-prompt-qr"><img src="/assets/v2/qr-tryon.svg" alt="QR code linking to the Jov&eacute;e Link try-on" width="228" height="228"></div><span class="app-prompt-qr-cap">Scan to open it<br>on your phone</span></div><div style="flex:1;min-width:0"><ul class="app-prompt-list"><li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>Try a colour on your own hands</li><li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>See nail artists near you on a map</li><li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>Message them, book a time, pay afterwards</li></ul><div class="app-prompt-stores"><a href="'+l+'" target="_blank" rel="noopener noreferrer" class="btn-store" data-tt-track="prompt_appstore" aria-label="Download on the App Store"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg><span class="btn-store-text"><small>Download on the</small><strong>App Store</strong></span></a><a href="'+d+'" target="_blank" rel="noopener noreferrer" class="btn-store" data-tt-track="prompt_playstore" aria-label="Get it on Google Play"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.609 1.814 13.792 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .609-.92zm10.89 10.893 2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.199 2.302 2.302a1 1 0 0 1 0 1.38l-2.302 2.302L15.395 12l2.303-2.492zM5.864 2.658l10.937 6.333-2.302 2.302L5.864 2.658z"/></svg><span class="btn-store-text"><small>Get it on</small><strong>Google Play</strong></span></a></div></div></div><button class="app-prompt-later">Not now</button>',document.body.appendChild(o),document.body.appendChild(e);var t=document.activeElement;function n(){o.classList.remove("show"),e.classList.remove("show"),i(),document.removeEventListener("keydown",s),setTimeout(function(){o.remove(),e.remove(),t&&t.focus&&t.focus()},350)}function s(r){r.key==="Escape"&&n()}e.querySelector(".app-prompt-close").addEventListener("click",n),e.querySelector(".app-prompt-later").addEventListener("click",n),o.addEventListener("click",n),document.addEventListener("keydown",s),e.querySelectorAll("a").forEach(function(r){r.addEventListener("click",function(){i()})}),requestAnimationFrame(function(){o.classList.add("show"),e.classList.add("show"),e.querySelector(".app-prompt-close").focus()})}c()||setTimeout(m,1400)})();
