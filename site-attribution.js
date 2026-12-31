// Where this visitor came from, kept for the whole visit (this tab, every page of the site):
// ?for=<audience> and the utm_* tags of the link they arrived by. A later link that carries its
// own tags replaces them. The pages read window.COEDIT_ATTR to tag analytics events (Umami) and the
// free-trial signup, so each signup shows which audience and campaign brought it.
(function () {
  var KEYS = ['for', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  var saved = {};
  try { saved = JSON.parse(sessionStorage.getItem('coedit-attr') || '{}') || {}; } catch (e) {}
  try {
    var q = new URLSearchParams(location.search), fresh = {}, any = false;
    KEYS.forEach(function (k) {
      var v = (q.get(k) || '').trim().slice(0, 100);
      if (v) { fresh[k] = v; any = true; }
    });
    // New campaign tags replace the old set; a bare ?for= only updates the audience.
    if (any) saved = KEYS.some(function (k) { return k !== 'for' && fresh[k]; }) ? Object.assign({ for: saved.for }, fresh) : Object.assign(saved, fresh);
    if (!saved.for) delete saved.for;
    sessionStorage.setItem('coedit-attr', JSON.stringify(saved));
  } catch (e) {}
  window.COEDIT_ATTR = saved;
  // The same, as analytics properties (the Umami bridge on each page attaches them, so every
  // pageview and event carries them). Only the ones that are set.
  var props = {}, map = { audience: 'for', campaign: 'utm_campaign', campaign_source: 'utm_source' };
  for (var p in map) if (saved[map[p]]) props[p] = saved[map[p]];
  window.COEDIT_ATTR_PROPS = props;
  // The ad behind this visit, for discount_email and purchase_completed. Anything with an @ is left out,
  // so a badly built link can't put an email address in the statistics.
  window.COEDIT_AD_PROPS = {};
  ['utm_term', 'utm_content'].forEach(function (k) { if (saved[k] && saved[k].indexOf('@') < 0) window.COEDIT_AD_PROPS[k] = saved[k]; });
})();

// The partner (creator) who sent this visitor: getcoedit.com/ref/<slug> (404.html turns it into
// /?ref=<slug>) or a link with ?ref=<slug>. COEDIT Cloud checks the partner and answers with a SIGNED
// token, kept in this browser (localStorage 'coedit-ref') for the partner program's window, across
// visits and tabs. A newer partner link replaces it: the latest click before signing up counts.
// The trial signup (and later the checkout) sends window.COEDIT_REF.token; the Cloud decides, never
// this page. window.COEDIT_REF_READY resolves once a fresh ?ref= has been checked.
(function () {
  var KEY = 'coedit-ref';
  var API = 'https://coedit-cloud.fly.dev/api/v1/referral/visit';
  try {
    var dev = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && localStorage.getItem('coedit-dev-api');
    if (dev) API = dev.replace(/\/+$/, '') + '/api/v1/referral/visit';
  } catch (e) {}
  function load() {
    try {
      var r = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (r && r.token && r.expires_at && r.expires_at * 1000 > Date.now()) return r;
      if (r) localStorage.removeItem(KEY);
    } catch (e) {}
    return null;
  }
  var held = load();
  window.COEDIT_REF = held;
  if (held && held.slug) window.COEDIT_ATTR_PROPS.partner = held.slug;
  var slug = '';
  try { slug = (new URLSearchParams(location.search).get('ref') || '').trim().toLowerCase().slice(0, 40); } catch (e) {}
  if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(slug)) { window.COEDIT_REF_READY = Promise.resolve(held); return; }
  window.COEDIT_REF_READY = fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: slug, token: held ? held.token : null }) })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      if (!j || !j.valid || !j.token) return held;            // unknown or inactive partner: keep what we had
      var ref = { token: j.token, slug: slug, name: j.partner_name, discount_pct: j.discount_pct, expires_at: j.expires_at };
      try { localStorage.setItem(KEY, JSON.stringify(ref)); } catch (e) {}
      window.COEDIT_REF = ref;
      window.COEDIT_ATTR_PROPS.partner = slug;
      return ref;
    })
    .catch(function () { return held; });
})();
