/* COEDIT site motion: the light animations every page shares. No library, about 4 KB.
 *
 *  - Tick marks: every <svg class="cm-tick"> draws itself the first time it scrolls into view,
 *    with a small pop. The ticks that mark a choice (.cm-box inside [aria-pressed]) draw when
 *    the choice is ticked and wipe away when it is unticked.
 *  - Checkboxes: every <input type="checkbox"> gets the site's own box with an animated tick.
 *    It stays a real checkbox, so the keyboard (Tab, Space), its <label> and screen readers
 *    work exactly as before. The cookie notice has no checkbox and is never touched.
 *  - Scroll reveal: on pages without their own (everything except the two landing pages,
 *    which load this with data-reveal="off"), blocks fade up as they enter the screen.
 *
 * Fails open: an element is hidden only after this script has marked it AND started watching
 * it, so if anything here breaks, or a page re-renders an element, it simply shows.
 * prefers-reduced-motion: nothing moves or fades; ticks and boxes appear in their final state.
 */
(function () {
  'use strict';
  var d = document, w = window, root = d.documentElement;
  var me = d.currentScript;
  var revealOff = me && me.getAttribute('data-reveal') === 'off';
  var reduce = !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var hasIO = 'IntersectionObserver' in w;
  var motion = !reduce && hasIO;

  var css =
    // Ticks. pathLength="1" on the path makes the dash maths independent of the tick's size.
    '.cm-tick{display:inline-block;width:1em;height:1em;vertical-align:-.12em;fill:none;stroke:currentColor;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round;overflow:visible}' +
    '.cm-tick path{stroke-dasharray:1;stroke-dashoffset:0}' +
    '.cm-motion .cm-tick[data-cm-wait] path{stroke-dashoffset:1}' +
    '.cm-motion .cm-tick[data-cm-go] path{transition:stroke-dashoffset .45s cubic-bezier(.65,0,.35,1) var(--cm-d,0s)}' +
    '.cm-motion .cm-tick[data-cm-go]{animation:cmPop .5s cubic-bezier(.34,1.56,.64,1) var(--cm-d,0s) both}' +
    // The pick-a-pack boxes in the store: the tick follows aria-pressed on the button.
    '.cm-box{transition:background-color .2s ease,border-color .2s ease,transform .2s ease}' +
    '.cm-box .cm-tick path{transition:stroke-dashoffset .3s cubic-bezier(.65,0,.35,1)}' +
    '[aria-pressed="false"] .cm-box .cm-tick path{stroke-dashoffset:1}' +
    '.cm-motion [aria-pressed="true"] .cm-box{animation:cmPop .35s cubic-bezier(.34,1.56,.64,1)}' +
    // Real checkboxes, restyled. appearance:none keeps the native element and its behaviour.
    'input[type=checkbox]{-webkit-appearance:none;appearance:none;position:relative;display:inline-grid;place-content:center;width:20px;height:20px;min-width:20px;margin:2px 0 0;border:1.5px solid #555;border-radius:6px;background:#141414;cursor:pointer;vertical-align:middle;transition:background-color .2s ease,border-color .2s ease,box-shadow .2s ease,transform .15s ease}' +
    'input[type=checkbox]::before{content:"";width:11px;height:6px;border:solid #fff;border-width:0 0 2.5px 2.5px;transform:translateY(-1px) rotate(-45deg) scale(0);transform-origin:center;transition:transform .25s cubic-bezier(.34,1.56,.64,1)}' +
    'input[type=checkbox]:checked{background:#e2504a;border-color:#e2504a}' +
    'input[type=checkbox]:checked::before{transform:translateY(-1px) rotate(-45deg) scale(1)}' +
    'input[type=checkbox]:hover{border-color:#e2504a}' +
    'input[type=checkbox]:active{transform:scale(.9)}' +
    'input[type=checkbox]:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    'input[type=checkbox]:disabled{opacity:.5;cursor:not-allowed}' +
    // Scroll reveal for the sub-pages.
    '.cm-motion [data-cm-rv]{transition:opacity .6s ease var(--cm-d,0s),transform .6s cubic-bezier(.2,.7,.2,1) var(--cm-d,0s)}' +
    '.cm-motion [data-cm-rv="wait"]{opacity:0;transform:translateY(18px)}' +
    '@keyframes cmPop{0%{transform:scale(.6)}60%{transform:scale(1.15)}100%{transform:scale(1)}}' +
    '@media (prefers-reduced-motion:reduce){input[type=checkbox],input[type=checkbox]::before,.cm-box,.cm-box .cm-tick path{transition:none!important;animation:none!important}}';

  var st = d.createElement('style');
  st.id = 'cm-motion-css';
  st.textContent = css;
  (d.head || root).appendChild(st);
  if (motion) root.classList.add('cm-motion');
  if (!motion) return;

  // ── Ticks ────────────────────────────────────────────────────────────────────────────
  var tickIO = new IntersectionObserver(function (entries) {
    var n = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      tickIO.unobserve(el);
      el.style.setProperty('--cm-d', Math.min(n++ * 0.08, 0.5) + 's');
      el.setAttribute('data-cm-go', '');
      // Two frames: the hidden state has to be painted before the transition can run from it.
      w.requestAnimationFrame(function () { w.requestAnimationFrame(function () { el.removeAttribute('data-cm-wait'); }); });
    });
  }, { rootMargin: '0px 0px -8% 0px' });

  function watchTicks(scope) {
    var list = scope.querySelectorAll ? scope.querySelectorAll('svg.cm-tick') : [];
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      if (t.hasAttribute('data-cm-seen') || t.closest('.cm-box')) continue;
      t.setAttribute('data-cm-seen', '');
      t.setAttribute('data-cm-wait', '');
      tickIO.observe(t);
    }
  }

  // ── Scroll reveal (sub-pages only) ─────────────────────────────────────────────────────
  var rvIO = revealOff ? null : new IntersectionObserver(function (entries) {
    var n = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      rvIO.unobserve(e.target);
      e.target.style.setProperty('--cm-d', Math.min(n++ * 0.08, 0.48) + 's');
      e.target.setAttribute('data-cm-rv', 'in');
    });
  }, { rootMargin: '0px 0px -6% 0px' });

  // Blocks are the children of <main> (and the page's own wrappers). A block taller than the
  // screen would fade as one slab, so the reveal goes down into it until the pieces fit.
  var RV_ROOTS = 'main > *, body > .wrap > *, body > header > *, body > footer, [data-cm-block]';
  var SKIP = '#coedit-cookies, nav, [role="dialog"], [aria-modal="true"], script, style, template, x-dc';
  function mark(el, depth) {
    if (el.hasAttribute('data-cm-rv') || el.matches(SKIP) || el.closest('[data-cm-rv], #coedit-cookies, [role="dialog"]')) return;
    var h = el.getBoundingClientRect().height;
    if (!h) return;
    if (h > w.innerHeight * 1.1 && depth < 4 && el.children.length) {
      for (var i = 0; i < el.children.length; i++) mark(el.children[i], depth + 1);
      return;
    }
    el.setAttribute('data-cm-rv', 'wait');
    rvIO.observe(el);
  }
  function watchBlocks(scope) {
    if (!rvIO || !scope.querySelectorAll) return;
    var list = scope.querySelectorAll(RV_ROOTS);
    for (var i = 0; i < list.length; i++) mark(list[i], 0);
  }

  function begin() {
    watchTicks(d);
    watchBlocks(d);
    // Pages drawn by the site's component runtime (the landing pages, the store, info) put their
    // content in after load. Ticks are picked up as they arrive, for a while, then the watcher
    // stops so scrolling never pays for it. Blocks are picked up once more after load only, so a
    // block the runtime redraws later (a price, a picked pack) never fades in a second time.
    w.addEventListener('load', function () { w.setTimeout(function () { watchBlocks(d); watchTicks(d); }, 60); });
    // Safety net: a render that lands between the first look and the watcher is still picked up.
    [400, 1200, 3000].forEach(function (ms) { w.setTimeout(function () { watchTicks(d); }, ms); });
    if (!('MutationObserver' in w)) return;
    var mo = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var a = muts[i].addedNodes;
        for (var j = 0; j < a.length; j++) if (a[j].nodeType === 1) watchTicks(a[j].parentNode || a[j]);
      }
    });
    mo.observe(d.body, { childList: true, subtree: true });
    w.setTimeout(function () { mo.disconnect(); }, 15000);
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', begin);
  else begin();
})();
