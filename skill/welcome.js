// The welcome pop-up on the home page: leave an email, get 10% off COEDIT for 48 hours. The Cloud makes the code, ends it and tells Omnisend to email it:
// POST /store/welcome (OCEDIT, cloud/app/welcome_discount.py).
//   skill-config.js welcome.formId set: the Omnisend form opens, and its submit is passed on to the Cloud.
//   empty, or Omnisend didn't load (some ad blockers stop it): the same pop-up is drawn here.
// Shown once, 8 seconds in or a screen down, never over the cookie notice or a video with sound, never to someone who bought.
// /#welcome opens it at once.
(function () {
  var S = window.SKILL_PAGE || {}, W = S.welcome || {}, SEEN = 'coedit-welcome', DAYS = 30;
  var live = /^https?:\/\//.test(S.apiUrl || ''), box = null, last = null, busy = false, shown = false, got = false;
  if (!W.on || !(live || S.preview)) return;
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var track = function (n, p) { try { if (window.plausible) window.plausible(n, { props: Object.assign({ product: 'editor' }, p) }); } catch (e) {} };
  var total = Math.round(S.price * (100 - W.percent)) / 100, cart = function () { return window.COEDIT_CART; };
  function price() { return '<s>₪' + S.price + '</s> <b>₪' + total + '</b> פעם אחת, לכל החיים'; }
  // The Cloud answered, or this visitor's 24 hours ended: also in a pop-up that is already open.
  addEventListener('coedit-price', function () {
    total = Math.round(S.price * (100 - W.percent)) / 100;
    var m = box && box.querySelector('.m'), x = box && box.querySelector('.t'); if (m) m.innerHTML = price(); if (x) x.textContent = terms();
  });
  var MSG = {
    invalid_email: 'משהו לא נכון בכתובת. בדקו ונסו שוב.',
    consent_required: 'כדי שנוכל לשלוח את הקוד צריך לאשר קבלת מיילים.',
    rate_limited: 'יותר מדי ניסיונות. נסו שוב מחר או כתבו לי.',
    welcome_unavailable: 'ההנחה לא זמינה כרגע.',
    used: 'כבר השתמשתם בהנחה עם הכתובת הזאת.',
    expired: 'ההנחה לכתובת הזאת כבר נגמרה.',
    error: 'הקוד לא נשלח. נסו שוב בעוד כמה דקות.'
  };
  var CARD = 'radial-gradient(ellipse 90% 52% at 50% 0,var(--glow)),#161616';
  var CSS = '#welcome{position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(10,10,10,.62);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);overflow:auto;direction:rtl;animation:wf .2s}@keyframes wf{from{opacity:0}}' +
    '#welcome .wb{position:relative;width:100%;max-width:430px;margin:auto;border:1px solid #5a2220;border-radius:20px;padding:34px 26px 24px;color:#fff;text-align:center;outline:none;overflow:hidden;background:' + CARD + ';box-shadow:0 40px 110px rgba(0,0,0,.7),0 0 70px rgba(217,58,53,.2);font:600 17px/1.5 Assistant,Arial,sans-serif;animation:wu .32s cubic-bezier(.2,.8,.2,1)}@keyframes wu{from{transform:translateY(26px)}}' +
    '#welcome .p{font:900 clamp(104px,33vw,142px)/.8 Ploni,Assistant,sans-serif;color:#e2504a;letter-spacing:-.04em;direction:ltr;margin:10px 0 14px}' +
    '#welcome h2{font-size:31px;line-height:1.1}#welcome .m{margin:8px 0 18px;font-size:18px}#welcome .m s{color:#999}#welcome .m b{font:900 22px/1 Ploni,Assistant,sans-serif}' +
    '#welcome form{display:flex;flex-direction:column;gap:11px}#welcome input[type=email]{text-align:center;font-size:18px;min-height:56px}' +
    '#welcome label{display:flex;gap:10px;align-items:flex-start;text-align:right;font-size:14px;line-height:1.45;color:#b4b4b4;cursor:pointer}#welcome label input{flex:none;width:22px;height:22px;margin:0;accent-color:#e2504a}#welcome label a{text-decoration:underline}' +
    '#welcome .go{width:100%;font-size:20px}#welcome .t{margin-top:12px;font-size:14px;color:#999}#welcome .x{position:absolute;top:12px;left:12px;z-index:1;width:44px;height:44px;border-radius:50%;border:1px solid #333;background:#1d1d1d;color:#eee;font-size:16px;cursor:pointer}' +
    '#welcome .er{color:#ffb84d;font-size:15px;font-weight:700}#welcome .er:empty{display:none}' +
    '#welcome .cd{direction:ltr;border:1px dashed #e2504a;background:#2a1716;border-radius:12px;padding:13px;font:800 25px/1.2 var(--mono);font-variant-numeric:slashed-zero;letter-spacing:.03em;user-select:all;margin:16px 0 12px}#welcome .then{margin:12px 0 16px}#welcome .left{justify-content:center;margin:12px 0 16px}';

  // The ad that brought this visitor, kept with the discount so a purchase from the email still counts for it. Only with cookie consent.
  function ad() {
    try { return JSON.parse(get('coedit-cookie-consent')).analytics && Object.keys(window.COEDIT_AD_PROPS || {}).length ? window.COEDIT_AD_PROPS : undefined; } catch (e) {}
  }
  // What the Cloud answered: keeps the discount for the cart, or gives back the reason there is none.
  function ask(email, then) {
    if (!live) { var c = cart().code(); then(null, c || { code: 'HI-EXAMPLE', total: total, email: email, ends: Math.floor(Date.now() / 1000) + W.hours * 3600 }, 'preview'); return; }
    fetch(S.apiUrl + '/store/welcome', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, consent: true, window: window.COEDIT_SALE ? COEDIT_SALE.note() : undefined }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.ok && j.code) { if (j.status === 'sent') { track('discount_email', window.COEDIT_AD_PROPS); if (window.coeditMetaLead) window.coeditMetaLead('discount_email'); } then(null, { ad: ad(), code: j.code, total: j.total_agorot / 100, email: email, ends: j.ends_at || undefined }, j.status); }
        else then(j.status in MSG ? j.status : (j.detail || {}).error in MSG ? j.detail.error : 'error');
      }); }).catch(function () { then('error'); });
  }

  // ---- the pop-up drawn here -------------------------------------------------------------------------------------------
  function close() {
    if (!box) return;
    box.remove(); box = null; seen();
    document.removeEventListener('keydown', keys);
    if (last && last.focus) last.focus();
  }
  function seen() { set(SEEN, String(Date.now())); if (location.hash === '#welcome') history.replaceState(null, '', location.pathname + location.search); }
  function keys(e) {
    if (e.key === 'Escape') return close();
    if (e.key !== 'Tab' || !box) return;
    var f = box.querySelectorAll('button,input,a[href]'), a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  }
  function submit(e) {
    e.preventDefault();
    var f = e.target, email = f.email.value.trim(), er = f.querySelector('.er'), go = f.querySelector('.go');
    if (go.disabled) return;
    if (!/^[^@\s]+@[^@\s]+\.[^@\s.]+$/.test(email)) { er.textContent = MSG.invalid_email; f.email.focus(); return; }
    if (!f.consent.checked) { er.textContent = MSG.consent_required; f.consent.focus(); return; }
    er.textContent = ''; go.disabled = true;
    ask(email, function (why, c, status) {
      if (why) { go.disabled = false; er.textContent = MSG[why]; if (box && why === 'used') f.email.focus(); return; }
      if (box) done(c, status);
      cart().setCode(c);
    });
  }
  function done(c, status) {
    box.querySelector('.inn').innerHTML = '<h2 style="margin-top:8px">ההנחה כבר בסל שלכם</h2><div class="cd"></div><p class="tx"></p><div class="left" data-left hidden><span>נגמרת <b data-until></b></span><span class="clock" data-clock></span></div><p class="then" data-then hidden></p><button type="button" class="go"></button>';
    box.querySelector('.cd').textContent = c.code;
    box.querySelector('.tx').textContent = status === 'preview' ? 'תצוגה מקדימה: קוד לדוגמה, לא נשלח מייל.' : status === 'already_sent' ? 'הקוד כבר נשלח אליכם למייל.' : 'שלחנו את הקוד גם למייל.';
    var g = box.querySelector('.go'); g.textContent = 'לסל, ₪' + c.total + ' לכל החיים';
    g.onclick = function () { close(); cart().open('welcome'); };
    g.focus();
  }
  function terms() {
    var all = 'הקוד תקף ל' + W.hours + ' שעות מהרגע שמשאירים מייל';
    return window.COEDIT_SALE && COEDIT_SALE.left() ? '₪' + total + ' עד שהטיימר באתר נגמר. אחר כך הקוד נותן ' + W.percent + '% הנחה מ₪' + S.sale.was + '. ' + all : all.replace('הקוד תקף', 'ההנחה תקפה');
  }
  function draw() {
    if (box) return;
    if (!document.getElementById('welcome-css')) { var st = document.createElement('style'); st.id = 'welcome-css'; st.textContent = CSS; document.head.appendChild(st); }
    last = document.activeElement;
    box = document.createElement('div'); box.id = 'welcome';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', W.percent + '% הנחה על COEDIT');
    box.innerHTML = '<div class="wb" tabindex="-1"><button type="button" class="x" aria-label="סגירה">✕</button><div class="inn">' +
      '<div class="p">' + W.percent + '%</div><h2>הנחה על COEDIT</h2><p class="m">' + price() + '</p>' +
      '<form novalidate><input type="email" name="email" autocomplete="email" inputmode="email" class="ltr" placeholder="you@example.com" aria-label="כתובת מייל">' +
      '<label><input type="checkbox" name="consent"><span>אפשר לשלוח לי את הקוד, טיפים ומבצעים של COEDIT במייל. אפשר להפסיק בכל רגע. <a href="/privacy/#he-15" target="_blank">מדיניות הפרטיות</a></span></label>' +
      '<p class="er" role="status"></p><button type="submit" class="go">לקבלת ההנחה</button></form><p class="t">' + terms() + '</p></div></div>';
    document.body.appendChild(box);
    box.querySelector('.x').onclick = close;
    box.addEventListener('pointerdown', function (e) { if (e.target === box) close(); });
    box.querySelector('form').addEventListener('submit', submit);
    document.addEventListener('keydown', keys);
    box.querySelector('.wb').focus({ preventScroll: true });
    track('welcome_shown');
  }

  // The look the Omnisend editor can't make: the site's font, the glow, Hebrew order for the consent line. Omnisend writes
  // the form into the page under classes that hold its id; without these rules the form still works, in plain Arial.
  function dress() {
    if (document.getElementById('welcome-om')) return;
    var f = '[class*="omnisend-form-' + W.formId, st = document.createElement('style'); st.id = 'welcome-om';
    st.textContent = f + '-content-inner"]{background:' + CARD + '!important;border:1px solid #5a2220!important;border-radius:20px!important;direction:rtl}' +
      f + '-section-"]{background:transparent!important}' + f + '"] *{font-family:Assistant,Arial,sans-serif!important}' +
      f + '-text-"] *,' + f + '-description-container"] *,' + f + '"] label *{color:#fff!important}' +
      f + '"] a{color:#ddd!important;text-decoration:underline!important}' + f + '-text-"] p{text-align:center!important}' + f + '-text-"] strong,' + f + '-action-"]{font-family:Ploni,Assistant,sans-serif!important;font-weight:900!important}' +
      f + '-section-"] ' + f + '-text-"] p[dir=ltr] strong{font-size:clamp(104px,33vw,142px)!important;line-height:.85!important;letter-spacing:-.04em;color:#e2504a!important}' +
      f + '"] input[type=email]{text-align:center!important;font-size:18px!important;min-height:56px;direction:ltr;background:#0f0f0f!important;color:#fff!important;border:1.5px solid #3a3a3a!important;border-radius:10px!important}' +
      f + '"] label{direction:rtl!important;text-align:right!important}' + f + '-description-container"]{direction:rtl;text-align:right!important}' +
      f + '"] button[type=submit]{min-height:56px;font-size:20px!important;background:linear-gradient(180deg,#e2504a,#c42e2a)!important;color:#fff!important;border-radius:9px!important}';
    document.head.appendChild(st);
  }

  // ---- the Omnisend form -----------------------------------------------------------------------------------------------
  addEventListener('omnisendForms', function (e) {
    var d = e.detail || {}; if (!W.formId || ((d.form || {}).id || d.formID) !== W.formId) return;
    if (d.eventName === 'view') { if (!shown) { shown = true; track('welcome_shown'); } }
    else if (d.eventName === 'close') { busy = false; seen(); if (got) { got = false; cart().open('welcome'); } }
    else if (d.eventName === 'submit') {
      var email = String((d.formValues || {}).emailField || '').trim(); if (!email) return;
      seen(); ask(email, function (why, c) { if (why) note(MSG[why]); else { cart().setCode(c); if (busy) got = true; else cart().open('welcome'); } });
    }
  });
  // A short line over the page, for an answer the Omnisend form can't show (already used, already ended).
  function note(t) {
    var n = document.createElement('div'); n.setAttribute('role', 'status'); n.textContent = t;
    n.style.cssText = 'position:fixed;inset:auto 16px 24px;z-index:2147483600;max-width:420px;margin:0 auto;background:#2a1716;border:1px solid #8a2c28;color:#fff;border-radius:12px;padding:16px 20px;text-align:center;font:700 17px/1.4 Assistant,Arial,sans-serif;box-shadow:0 20px 50px rgba(0,0,0,.6)';
    document.body.appendChild(n); setTimeout(function () { n.remove(); }, 9000);
  }
  function open() {
    if (box || busy) return;
    // The Omnisend form has its prices typed in: during the sale, or at another price, the pop-up drawn here shows the right ones.
    if (!W.formId || !live || (window.COEDIT_SALE && COEDIT_SALE.on) || S.price !== W.formPrice) { draw(); return; }
    busy = true; shown = got = false; dress();
    try { window.omnisend.push(['openForm', W.formId]); } catch (e) {}
    setTimeout(function () { if (!shown && busy) { busy = false; draw(); } }, 3500);
  }
  window.COEDIT_WELCOME = { open: open }; 
  function hash() { if (location.hash === '#welcome') open(); }
  addEventListener('hashchange', hash); hash();

  if (get('coedit-bought') || cart().code() || Date.now() - (Number(get(SEEN)) || 0) < DAYS * 864e5) return;
  var t0 = Date.now(), timer = setInterval(function () {
    if (box || busy || cart().code() || Date.now() - (Number(get(SEEN)) || 0) < DAYS * 864e5) { clearInterval(timer); return; }
    var other = document.getElementById('coedit-cookies') || document.hidden || [].some.call(document.querySelectorAll('video'), function (v) { return !v.muted && !v.paused; });
    if (!other && (Date.now() - t0 > 8000 || window.scrollY > window.innerHeight)) { clearInterval(timer); open(); }
  }, 500);
})();
