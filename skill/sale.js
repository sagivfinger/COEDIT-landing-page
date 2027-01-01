// The sale: every visitor has their own 24 hours from the first visit. The line at the top with that visitor's clock, the
// crossed-out price and the percent. Settings: skill-config.js, `sale`. Loaded first in <body>, so nothing jumps.
// The Cloud decides (OCEDIT, cloud/app/skill_product.py): the first visit gets a signed note with its time, kept here in the
// browser and sent back with the payment. When the 24 hours are over this visitor sees and pays the regular price, and the
// clock never starts again for them. COEDIT_SKILL_SALE=over ends it for everybody at once, also on pages that are open.
(function () {
  var S = window.SKILL_PAGE || {}, C = S.sale || {}, root = document.documentElement, KEY = 'coedit-sale', live = /^https?:/.test(S.apiUrl || '');
  var written = S.price, now = S.price, bar = null, end = 0, timer = 0, asking = null, st = null;
  var all = function (s) { return [].slice.call(document.querySelectorAll(s)); }, two = function (n) { return (n < 10 ? '0' : '') + n; };
  function keep(v) { st = v; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function tick() {
    var s = Math.ceil((end - Date.now()) / 1000), b = bar && bar.querySelector('.clock'); if (!b) return clearInterval(timer);
    if (s <= 0) { end = 0; keep({ w: st && st.w, price: C.was, was: 0, end: 0 }); show(C.was, 0); setTimeout(check, 1500); return; }
    b.textContent = two(Math.floor(s / 3600)) + ':' + two(Math.floor(s / 60) % 60) + ':' + two(s % 60);
  }
  function show(price, was) {
    var on = was > price, pct = on ? Math.round((1 - price / was) * 100) + '%' : '', put = function (k, v) { all('[data-sale=' + k + ']').forEach(function (e) { e.textContent = on ? v : ''; }); };
    clearInterval(timer); root.classList.toggle('sale', on);
    if (on && !bar) {
      bar = document.createElement('a'); bar.className = 'salebar'; document.body.insertBefore(bar, document.body.firstChild);
      bar.innerHTML = '<span></span><span class="l"><span></span><span class="clock" role="timer">00:00:00</span></span>';
    }
    if (!on && bar) { bar.remove(); bar = null; }
    if (bar) {
      bar.firstChild.textContent = C.text.replace('{percent}', pct); bar.lastChild.firstChild.textContent = C.left;
      bar.lastChild.classList.toggle('w', !end); // no clock before the Cloud has said how much is left
      var to = document.querySelector('a[href$="#pricing"]'); if (to) bar.href = to.href;
      if (end) timer = setInterval(tick, 1000);
    }
    put('was', '₪' + was); put('pct', pct + ' הנחה'); put('off', '\u200e-' + pct);
    S.price = price;
    if (price !== now || price !== written) {
      all('[data-price],[data-total]').forEach(function (e) { e.textContent = '₪' + price; });
      now = price;
    }
    dispatchEvent(new Event('coedit-price')); // shop.js draws a visitor's own code over it
    if (bar && end) tick();
  }
  // Asks the Cloud. Without an answer the page stays as it is. Resolves to true when the price changed.
  function check() {
    if (!live) return Promise.resolve(false);
    if (asking) return asking;
    var before = S.price;
    asking = fetch(S.apiUrl + '/store/skill/price' + (st && st.w ? '?w=' + encodeURIComponent(st.w) : ''), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      if (!(j.price_agorot > 0)) return false;
      end = j.seconds_left > 0 ? Date.now() + j.seconds_left * 1000 : 0;
      keep({ w: j.window || (st && st.w) || null, price: j.price_agorot / 100, was: (j.was_agorot || 0) / 100, end: end });
      window.COEDIT_SALE.on = j.sale === 'on';
      show(st.price, st.was); return S.price !== before;
    }).catch(function () { return false; }).then(function (v) { asking = null; return v; });
    return asking;
  }
  // on: the sale is running, also for a visitor whose own hours are over (welcome.js). left: when this visitor's hours end (ms), 0 without.
  // note: goes with every price question.
  window.COEDIT_SALE = { check: check, on: !!C.on, left: function () { return bar && end > Date.now() ? end : 0; }, note: function () { return (st && st.w) || undefined; } };
  if (!C.on) return;
  var css = document.createElement('style');
  css.textContent = '.salebar{position:sticky;top:0;z-index:55;display:flex;justify-content:center;align-items:center;gap:4px 12px;flex-wrap:wrap;background:linear-gradient(90deg,#3a1312,#5a1d1b 50%,#3a1312);border-bottom:1px solid #6b2522;color:#fff;text-decoration:none;text-align:center;font:800 15px/1.45 Assistant,Arial,sans-serif;padding:10px 14px}' +
    '.salebar .l{display:inline-flex;align-items:center;gap:8px;color:#ffb4ae;font-weight:700}.salebar .w{visibility:hidden}.salebar .clock{direction:ltr;font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:.5px;background:rgba(0,0,0,.35);border:1px solid #7a2a27;border-radius:6px;color:#fff;padding:1px 8px}' +
    '.sale{scroll-padding-top:84px}.sale #bar,.sale [data-was]{display:none!important}' +
    '[data-sale]:empty{display:none!important}s[data-sale]{text-decoration:line-through;text-decoration-color:#ff4a42;text-decoration-thickness:3px;color:#b4b4b4;white-space:nowrap}' +
    '[data-sale=pct],[data-sale=off]{font:800 15px/1 Assistant,Arial,sans-serif;background:#c42e2a;color:#fff;border-radius:7px;padding:7px 10px;white-space:nowrap;align-self:center}';
  document.head.appendChild(css);
  try { st = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  // The preview has no Cloud: the same 24 hours, counted here only. Its menu can jump to the end and back.
  if (!live && S.preview) {
    if (location.hash === '#sale-new') st = null;
    if (location.hash === '#sale-over') st = { price: C.was, was: 0, end: 0 };
    if (!st) st = { price: S.price, was: C.was, end: Date.now() + 864e5 };
    keep(st);
    addEventListener('hashchange', function () { if (/^#sale-/.test(location.hash)) location.reload(); });
  }
  // What the Cloud said last time, so a page opened after the 24 hours doesn't flash the sale.
  var first = st && st.price > 0 ? st : { price: S.price, was: C.was, end: 0 };
  if (first.end && first.end <= Date.now()) first = { price: C.was, was: 0, end: 0 };
  end = first.end || 0; show(first.price, first.was);
  var ready = function () { show(S.price, bar ? first.was : 0); check(); };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', ready); else ready();
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  setInterval(function () { if (!document.hidden) check(); }, 3e5);
})();
