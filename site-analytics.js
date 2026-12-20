// Site analytics: PostHog (project CoEdit, US Cloud), only after the visitor agrees to cookies.
// The same notice and the same choice also govern the Meta Pixel (meta-pixel.js, loaded before this
// file): accepting starts both, declining starts neither.
//
// Every page loads this file once, after site-attribution.js. Nothing is sent to PostHog or Meta and no
// PostHog or Meta cookie is set until the visitor presses "אישור" on the cookie notice. Declining is kept,
// and the notice does not come back. A visitor can change their mind from the privacy page
// (link: /?cookies=settings), or from code: window.COEDIT_COOKIES.open().
//
// The pages call window.plausible(name, { props }) for product, cart and signup events (the
// interface kept since Plausible and Umami). Before consent those calls wait in this page's
// memory only. On consent they are sent; on decline or on leaving the page they are dropped.
(function () {
  // The public PROJECT key (phc_…), from PostHog → Project settings. It is safe in a web page.
  // Until it is filled in, no notice is shown, nothing is loaded and every event is dropped.
  var COEDIT_POSTHOG_KEY = 'phc_n4dRMfj89rYiLN5AJvsLvsLBzkW3cWnNtceotSeRxinV';
  var API_HOST = 'https://us.i.posthog.com';
  var STORE = 'coedit-cookie-consent'; // {"v":1,"analytics":true|false,"at":"YYYY-MM-DD"}
  var VERSION = 1;

  var live = /^phc_[A-Za-z0-9]{20,}$/.test(COEDIT_POSTHOG_KEY);
  var started = false;
  var waiting = [];
  // The Meta Pixel, when meta-pixel.js is on this page and has an id. It waits for the same choice.
  var pixel = window.COEDIT_META && window.COEDIT_META.enabled ? window.COEDIT_META : null;

  function readChoice() {
    try {
      var c = JSON.parse(localStorage.getItem(STORE) || 'null');
      return c && c.v === VERSION && typeof c.analytics === 'boolean' ? c.analytics : null;
    } catch (e) { return null; }
  }
  function saveChoice(yes) {
    var d = new Date();
    var day = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    try { localStorage.setItem(STORE, JSON.stringify({ v: VERSION, analytics: yes, at: day })); } catch (e) {}
  }

  function start() {
    if (started || !live) return;
    started = true;
    // PostHog's own loader: a stub that queues calls until array.js arrives.
    !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagPayload isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
    window.posthog.init(COEDIT_POSTHOG_KEY, {
      api_host: API_HOST,
      // Anonymous visitors stay anonymous: no person profiles until someone is identified.
      person_profiles: 'identified_only',
      capture_pageview: true,
      capture_pageleave: true,
      // No session recordings and no autocaptured clicks: only the named events.
      disable_session_recording: true,
      autocapture: false
    });
    // Audience and campaign (site-attribution.js) ride along on every event.
    var attr = window.COEDIT_ATTR_PROPS || {};
    if (Object.keys(attr).length) window.posthog.register(attr);
    var q = waiting; waiting = [];
    q.forEach(function (ev) { try { window.posthog.capture(ev[0], ev[1]); } catch (e) {} });
  }

  // Consent withdrawn: stop sending and remove what PostHog stored in this browser.
  function stop() {
    waiting = [];
    if (window.posthog && window.posthog.opt_out_capturing) {
      try { window.posthog.opt_out_capturing(); window.posthog.reset(); } catch (e) {}
    }
    try {
      document.cookie.split(';').forEach(function (c) {
        var name = c.split('=')[0].trim();
        if (/^ph_/.test(name)) {
          document.cookie = name + '=; Max-Age=0; path=/';
          document.cookie = name + '=; Max-Age=0; path=/; domain=.' + location.hostname.replace(/^www\./, '');
        }
      });
      for (var i = localStorage.length - 1; i >= 0; i--) {
        var k = localStorage.key(i);
        if (k && /^ph_/.test(k)) localStorage.removeItem(k);
      }
      for (var j = sessionStorage.length - 1; j >= 0; j--) {
        var s = sessionStorage.key(j);
        if (s && /^ph_/.test(s)) sessionStorage.removeItem(s);
      }
    } catch (e) {}
    started = false;
  }

  // The checkout code names its two events checkout_start / checkout_paid; the dashboard
  // (FrameOS) reads the funnel as checkout_started / purchase_completed. One name leaves here.
  var RENAME = { checkout_start: 'checkout_started', checkout_paid: 'purchase_completed' };

  window.plausible = function (name, opts) {
    if (!live) return;
    if (RENAME.hasOwnProperty(name)) name = RENAME[name];
    var props = (opts && opts.props) || {};
    if (started) { try { window.posthog.capture(name, props); } catch (e) {} return; }
    if (readChoice() === null && waiting.length < 50) waiting.push([name, props]);
  };
  window.plausible.init = function () {};

  // ---- The notice ----------------------------------------------------------------------------
  var STYLE =
    '#coedit-cookies{position:fixed;inset:auto 16px 16px 16px;z-index:2147483000;max-width:560px;margin:0 auto;' +
    'background:#1c1c1c;color:#ececec;border:1px solid #333;border-radius:14px;padding:16px 18px;' +
    'box-shadow:0 10px 30px rgba(0,0,0,.45);font:14px/1.6 Assistant,Assistant,system-ui,sans-serif;direction:rtl;text-align:right}' +
    '#coedit-cookies p{margin:0 0 12px}' +
    '#coedit-cookies a{color:#bbb;text-decoration:underline}' +
    '#coedit-cookies .cc-row{display:flex;gap:10px;flex-wrap:wrap}' +
    '#coedit-cookies button{font:inherit;font-weight:600;border-radius:10px;padding:9px 18px;cursor:pointer;min-height:40px}' +
    '#coedit-cookies .cc-yes{background:#e2504a;color:#fff;border:1px solid #e2504a}' +
    '#coedit-cookies .cc-no{background:transparent;color:#ececec;border:1px solid #555}' +
    '#coedit-cookies button:focus-visible{outline:2px solid #fff;outline-offset:2px}';

  function close() {
    var el = document.getElementById('coedit-cookies');
    if (el) el.parentNode.removeChild(el);
  }

  function open() {
    if (!(live || pixel) || document.getElementById('coedit-cookies')) return;
    if (!document.getElementById('coedit-cookies-style')) {
      var st = document.createElement('style');
      st.id = 'coedit-cookies-style';
      st.textContent = STYLE;
      document.head.appendChild(st);
    }
    var box = document.createElement('div');
    box.id = 'coedit-cookies';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-live', 'polite');
    box.setAttribute('aria-label', 'הסכמה לעוגיות');
    box.lang = 'he';
    box.innerHTML =
      '<p>נשמח להשתמש בעוגיות (cookies) לניתוח שימוש באתר ולמדידת הפרסום שלנו בפייסבוק ובאינסטגרם (Meta), ' +
      'כדי להבין אילו עמודים ומודעות עוזרים ומה כדאי לשפר. ' +
      'בלי הסכמה, האתר עובד בדיוק אותו דבר. <a href="/privacy/">מדיניות פרטיות</a></p>' +
      '<div class="cc-row"><button type="button" class="cc-yes">אישור</button>' +
      '<button type="button" class="cc-no">דחייה</button></div>';
    box.querySelector('.cc-yes').onclick = function () { saveChoice(true); close(); start(); if (pixel) pixel.start(); };
    box.querySelector('.cc-no').onclick = function () { saveChoice(false); close(); stop(); if (pixel) pixel.stop(); };
    (document.body || document.documentElement).appendChild(box);
  }

  window.COEDIT_COOKIES = { open: open, choice: readChoice };

  if (!live && !pixel) return;
  var choice = readChoice();
  var askAgain = /[?&]cookies=settings\b/.test(location.search);
  if (choice === true) start();
  if (choice === null || askAgain) {
    if (document.body) open();
    else document.addEventListener('DOMContentLoaded', open);
  }
})();
