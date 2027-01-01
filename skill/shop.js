// The cart page (/cart/), where people also pay, and the discount clock on every page. Settings: skill-config.js.
// The Cloud decides every price, discount and end time (OCEDIT, cloud/app/checkout.py, welcome_discount.py); these pages
// only show them. No card details here.
(function () {
  var S = window.SKILL_PAGE || {}, live = /^https?:\/\//.test(S.apiUrl || ''), CODE = 'coedit-code', LINK = 'coedit-link-code';
  var $ = function (id) { return document.getElementById(id); }, all = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var ils = function (n) { return '₪' + (Math.round(n * 100) / 100); }, now = function () { return Date.now() / 1000; };
  var track = function (n, p) { try { if (window.plausible) window.plausible(n, { props: Object.assign({}, window.COEDIT_ATTR_PROPS || {}, { product: 'editor' }, p) }); } catch (e) {} };
  var MSG = {
    invalid_email: 'משהו לא נכון בכתובת. בדקו ונסו שוב.',
    terms: 'כדי להמשיך צריך לאשר את התנאים.',
    preview: 'תצוגה מקדימה: התשלום עוד לא מחובר.',
    closed: 'הרכישה עוד לא נפתחה, ולא חויבתם.',
    rate_limited: 'יותר מדי ניסיונות. נסו שוב בעוד שעה או כתבו לי.',
    badcode: 'הקוד לא עובד או שכבר השתמשו בו. אפשר לקנות גם בלי קוד.',
    late: function () { return 'ההנחה נגמרה. המחיר הוא ' + ils(S.price) + ', פעם אחת.'; },
    sale: function () { return 'המחיר השתנה ועכשיו הוא ' + ils(S.price) + '. אם זה בסדר, לחצו שוב.'; },
    error: 'לא הצלחנו לפתוח את דף התשלום, ולא חויבתם. נסו שוב בעוד כמה דקות.',
    codeerror: 'לא הצלחנו לבדוק את הקוד. נסו שוב בעוד כמה דקות.'
  };
  var note = function () { return window.COEDIT_SALE ? COEDIT_SALE.note() : undefined; }; // this visitor's hours in the sale
  var FROM = 'coedit-cart-from', code = null, bar = all('[data-bar]')[0];

  // { code, total, email, ends }: the visitor's own discount. ends (seconds) comes from the Cloud and never restarts here.
  function read() { try { var c = JSON.parse(localStorage.getItem(CODE)); code = c && c.code && c.total > 0 ? c : null; } catch (e) {} }
  function keep(v) { code = v; if (v && !v.of) v.of = S.price; try { if (v) localStorage.setItem(CODE, JSON.stringify(v)); else localStorage.removeItem(CODE); } catch (e) {} draw(); }
  function say(k) { all('.msg').forEach(function (m) { var t = MSG[k] || MSG.error; m.textContent = !k ? '' : typeof t === 'function' ? t() : t; }); }
  function clock(s) { var p = function (n) { return (n < 10 ? '0' : '') + n; }; s = Math.max(0, Math.floor(s)); return p(Math.floor(s / 3600)) + ':' + p(Math.floor(s / 60) % 60) + ':' + p(s % 60); }

  // The end in words, by the visitor's own clock: "היום ב21:15", "מחר ב21:15", "מחרתיים ב21:15".
  function until(s) {
    var d = new Date(s * 1000), a = new Date(), day = function (x) { return Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) / 864e5; }, n = day(d) - day(a);
    return (['היום', 'מחר', 'מחרתיים'][n] || 'ה' + d.getDate() + '.' + (d.getMonth() + 1)) + ' ב' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }

  // `of`: the price the code was checked at. When the price changed since, the same share of the new one, until the Cloud answers.
  function cost() { return code.total * S.price / (code.of || S.price); }
  function draw() {
    if (code && code.ends && now() >= code.ends) { code = null; try { localStorage.removeItem(CODE); } catch (e) {} say('late'); }
    var total = code ? cost() : S.price, timed = !!(code && code.ends);
    all('[data-price]').forEach(function (e) { e.textContent = ils(S.price); });
    all('[data-total]').forEach(function (e) { e.textContent = ils(total); });
    all('[data-was]').forEach(function (e) { e.hidden = !code; });
    all('[data-off-row]').forEach(function (e) { e.hidden = !code; });
    // During the sale the visitor's own 24 hours usually end before the code: one clock, and in words what comes after it.
    var sale = window.COEDIT_SALE ? COEDIT_SALE.left() : 0, then = !!(code && sale && (!code.ends || code.ends * 1000 > sale));
    all('[data-then]').forEach(function (e) { e.hidden = !then; if (then) e.textContent = ils(total) + ' עד שהטיימר למעלה נגמר. אחר כך ' + ils(S.sale.was * code.total / (code.of || S.price)) + (code.ends ? ' עד ' + until(code.ends) : '') + '.'; });
    if (code && sale) all('[data-sale=pct]').forEach(function (e) { e.textContent = Math.round((1 - S.price / S.sale.was) * 100) + '% + ' + Math.round((1 - code.total / (code.of || S.price)) * 100) + '% הנחה'; });
    else if (sale) all('[data-sale=pct]').forEach(function (e) { e.textContent = Math.round((1 - S.price / S.sale.was) * 100) + '% הנחה'; });
    all('[data-left]').forEach(function (e) { e.hidden = !timed || then; });
    if (timed) all('[data-until]').forEach(function (e) { e.textContent = until(code.ends); });
    if (code) {
      all('[data-off]').forEach(function (e) { e.textContent = '\u2066-' + ils(S.price - cost()) + '\u2069'; });
      all('[data-code]').forEach(function (e) { e.textContent = code.code; });
    }
    if (bar) {
      bar.textContent = timed ? ils(total) + ' במקום ' + ils(S.price) + ', עד ' + until(code.ends) : '';
      $('bar').hidden = !timed;
    }
    if ($('cp-open')) { $('cp-open').hidden = !!code || !$('cp').hidden; if (code) $('cp').hidden = true; }
    if ($('pay-go') && !$('pay-go').disabled) $('pay-go').textContent = 'לתשלום מאובטח · ' + ils(total);
    tick();
  }
  function tick() {
    if (!code || !code.ends) return;
    if (now() >= code.ends) { draw(); return; }
    var t = clock(code.ends - now()); all('[data-clock]').forEach(function (e) { e.textContent = t; });
  }
  function apply(raw) {
    var v = String(raw || '').replace(/\s+/g, '').toUpperCase().slice(0, 40); if (!v) return;
    say('');
    if (!live) {
      if (S.preview && v === 'HI-EXAMPLE') { if (!code) keep({ code: v, total: S.price * (100 - S.welcome.percent) / 100, ends: now() + S.welcome.hours * 3600 }); }
      else say('badcode');
      return;
    }
    fetch(S.apiUrl + '/store/coupon', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: v, product: 'skill', window: note() }) })
      .then(function (r) { return r.json().then(function (j) {
        if (r.ok) { keep({ code: v, total: j.total_agorot / 100, email: code && code.email, ad: code && code.ad, ends: j.ends_at || undefined }); return; }
        var e = (j.detail || {}).error || '';
        if (/coupon/.test(e)) { keep(null); say(e === 'coupon_expired' ? 'late' : 'badcode'); } else say(/_unavailable$/.test(e) ? 'closed' : 'codeerror');
      }); }).catch(function () { say('codeerror'); });
  }

  // ---- the cart is its own page --------------------------------------------------------------------------------------
  // Every [data-cart] is a plain link to /cart/; the name of the button is kept for the statistics.
  function from(x) { try { sessionStorage.setItem(FROM, x); } catch (e) {} }
  function openCart(x) { from(x || ''); location.href = '/cart/'; }
  window.COEDIT_CART = { open: openCart, setCode: keep, code: function () { read(); return code; } };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-cart]'); if (a) from(a.getAttribute('data-cart'));
    if (e.target.closest && e.target.closest('[data-off-x]')) { keep(null); say(''); }
  });
  // Older links: /#cart, /#buy and /#trial.
  function hash() { if (/^#(cart|buy|trial)$/.test(location.hash) && !$('pay')) { from('link'); location.replace('/cart/' + location.search); } }

  // ---- paying, on the cart page --------------------------------------------------------------------------------------------------
  read();
  var form = $('pay');
  if (form) {
    var src = ''; try { src = sessionStorage.getItem(FROM) || ''; sessionStorage.removeItem(FROM); } catch (e) {}
    track('cart_viewed', src ? { source: src } : {});
    if (code && code.email) form.email.value = code.email;
    // The reminder (OCEDIT, cloud/app/skill_reminders.py): the line under the field says it, a tick refuses it. An address is
    // passed on only after someone typed it here; one that was replaced or refused is taken back.
    var told = null, valid = function (v) { return /^[^@\s]+@[^@\s]+\.[^@\s.]+$/.test(v); };
    var remind = function () { return !!S.reminders && !form.noremind.checked; };
    function left() {
      var v = form.email.value.trim(), post = function (m, r) {
        fetch(S.apiUrl + '/store/cart', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: m, remind: r }) }).catch(function () {});
      };
      if (!live || !S.reminders) return;
      if (told && told !== v) { post(told, false); told = null; }
      if (valid(v) && remind()) { if (told !== v) { told = v; post(v, true); } }
      else if (told) { post(told, false); told = null; }
    }
    all('[data-soon]').forEach(function (e) { e.hidden = S.open !== false; });
    all('[data-reminder]').forEach(function (e) { e.hidden = !S.reminders; });
    form.email.addEventListener('change', left); form.noremind.addEventListener('change', left);
    $('cp-open').addEventListener('click', function () { $('cp').hidden = false; $('cp-open').hidden = true; form.coupon.focus(); });
    $('cp-go').addEventListener('click', function () { apply(form.coupon.value); });
    form.coupon.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); apply(form.coupon.value); } });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var go = $('pay-go'), email = form.email.value.trim();
      if (go.disabled) return;
      if (!valid(email)) { say('invalid_email'); form.email.focus(); return; }
      if (!form.terms.checked) { say('terms'); form.terms.focus(); return; }
      if (!live) { say(S.preview ? 'preview' : 'closed'); return; }
      say(''); go.disabled = true; go.textContent = 'פותחים את דף התשלום…';
      track('checkout_start', { plan: 'editor' });
      var fail = function (k) { go.disabled = false; draw(); say(k); };
      (window.COEDIT_SALE ? COEDIT_SALE.check() : Promise.resolve(false)).then(function (changed) {
      if (changed) { fail('sale'); return; }
      fetch(S.apiUrl + '/store/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        // A code typed but not applied still counts: the Cloud checks it.
        body: JSON.stringify({ email: email, name: form.name.value.trim() || undefined, product: 'skill', coupon: (code && code.code) || form.coupon.value.trim() || undefined, remind: remind(), window: note() }) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) {
          if (r.ok && /^https:\/\//.test(j.payment_url || '')) { location.href = j.payment_url; return; }
          var err = (j.detail || {}).error || '';
          if (/coupon/.test(err)) { keep(null); fail(err === 'coupon_expired' ? 'late' : 'badcode'); return; }
          fail(err === 'invalid_email' || err === 'rate_limited' ? err : /_unavailable$/.test(err) ? 'closed' : 'error');
        }); }).catch(function () { fail('error'); });
      });
    });
    // Back from the payment page with the browser's back button: the button works again.
    addEventListener('pageshow', function (e) { if (e.persisted) { $('pay-go').disabled = false; read(); draw(); } });
  }
  addEventListener('storage', function (e) { if (e.key === CODE) { read(); draw(); } });
  addEventListener('coedit-price', function () { draw(); if (code && live && code.of !== S.price) apply(code.code); }); // the sale ended (sale.js)
  draw(); setInterval(tick, 1000);
  // The email's button: /cart/?code=… (the page itself takes the code out of the address).
  var linked = null; try { linked = sessionStorage.getItem(LINK); sessionStorage.removeItem(LINK); } catch (e) {}
  addEventListener('hashchange', hash); hash();
  if (linked) apply(linked);
})();
