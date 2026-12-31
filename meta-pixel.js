// Meta Pixel (Facebook / Instagram ads), only after the visitor agrees to cookies.
// Loaded by the home, store, info and DaVinci pages, before site-analytics.js.
//
// Nothing from Meta is loaded and no Meta cookie is set until the visitor presses "אישור" on the
// cookie notice (site-analytics.js owns the notice and the stored choice). A decline loads nothing.
// After consent it reports a PageView, and window.coeditMetaLead() reports a "Lead" when COEDIT
// Cloud has emailed a free trial key or the new COEDIT's discount code, so the ads can aim at people who sign up, not only at people
// who click. window.coeditMetaPurchase() reports a "Purchase" from skill/thanks/. Only those three events are sent: no email, name or key ever goes to Meta. autoConfig is
// off, so the pixel does not scan buttons or page data on its own; "Automatic advanced matching"
// (which would read form fields) must also stay OFF in Events Manager > the dataset's Settings.
// The privacy policy (sections 12 and 15) describes exactly this; change both together.
// An empty META_PIXEL_ID turns the pixel off everywhere.
(function () {
  var META_PIXEL_ID = '1490063012714476';
  var STORE = 'coedit-cookie-consent'; // written by site-analytics.js: {"v":1,"analytics":true|false,...}
  var VERSION = 1;
  var loaded = false;  // fbevents.js was requested and the pixel initialised (once per page)
  var active = false;  // consent is currently given

  function consented() {
    try {
      var c = JSON.parse(localStorage.getItem(STORE) || 'null');
      return !!c && c.v === VERSION && c.analytics === true;
    } catch (e) { return false; }
  }

  function start() {
    if (!META_PIXEL_ID || active) return;
    active = true;
    if (loaded) { try { fbq('consent', 'grant'); } catch (e) {} return; }
    loaded = true;
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('set', 'autoConfig', false, META_PIXEL_ID);
    fbq('init', META_PIXEL_ID);
    fbq('track', 'PageView');
  }

  // Consent withdrawn: stop sending and remove the cookies Meta set in this browser.
  function stop() {
    active = false;
    if (loaded) { try { fbq('consent', 'revoke'); } catch (e) {} }
    try {
      ['_fbp', '_fbc'].forEach(function (name) {
        document.cookie = name + '=; Max-Age=0; path=/';
        document.cookie = name + '=; Max-Age=0; path=/; domain=.' + location.hostname.replace(/^www\./, '');
      });
    } catch (e) {}
  }

  window.coeditMetaLead = function (what) {
    if (!active) return;
    try { fbq('track', 'Lead', { content_name: what || 'free_trial' }); } catch (e) {}
  };
  // A paid order of COEDIT for Claude Code (skill/thanks/): the amount only, no email, name or order number.
  window.coeditMetaPurchase = function (amount) {
    if (!active) return false;
    try { fbq('track', 'Purchase', { value: amount, currency: 'ILS', content_name: 'coedit_skill' }); return true; } catch (e) { return false; }
  };
  window.COEDIT_META = { enabled: !!META_PIXEL_ID, start: start, stop: stop };

  if (consented()) start();
})();
