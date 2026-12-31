// The home page: the demo, the sliding videos, clips that play only while on screen, the buy bar on phones.
(function () {
  var S = window.SKILL_PAGE || {}, $ = function (id) { return document.getElementById(id); }, all = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var track = function (n, p) { try { if (window.plausible) window.plausible(n, { props: Object.assign({}, window.COEDIT_ATTR_PROPS || {}, p) }); } catch (e) {} };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, IO = 'IntersectionObserver' in window;
  var play = function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
  // Only one video is heard at a time.
  function hear(v) { all('video').forEach(function (o) { if (o === v) return; o.muted = true; if (o === d) o.pause(); }); v.muted = false; play(v); track('demo_sound', { video: v.id }); }

  // Clips: no sound, play while visible. A visitor who asked for less motion gets the picture and the controls.
  var clips = all('[data-clip]');
  if (still || !IO) clips.forEach(function (v) { v.controls = true; });
  else { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) play(e.target); else e.target.pause(); }); }, { threshold: .25 }); clips.forEach(function (v) { io.observe(v); }); }
  all('[data-sound]').forEach(function (b) {
    var v = $(b.getAttribute('data-sound')), t = b.querySelector('span');
    v.addEventListener('volumechange', function () { t.textContent = v.muted ? 'הפעלת סאונד' : 'השתקה'; });
    b.onclick = function () { if (v.muted) { v.currentTime = 0; hear(v); } else v.muted = true; };
  });

  // Before and after: drag anywhere on the picture. Both versions come from one film, drawn side by side at the handle,
  // so they always show the same moment. The film is fetched when the section is near and plays only on screen.
  (function () {
    var box = $('ba'), v = $('ba-v'), r = $('ba-r'), c = box.querySelector('canvas'), g = c.getContext('2d'), W = c.width, H = c.height;
    var was = box.querySelector('.was'), now = box.querySelector('.now'), at = 50, used = false, hint = 0, down = null;
    // The edit is on the left of the handle, the original on its right (Hebrew reads from the right).
    var draw = function () {
      if (v.readyState < 2) return;
      var x = Math.round(W * at / 100), w = v.videoWidth / 2, h = v.videoHeight;
      if (x > 0) g.drawImage(v, 0, 0, w * x / W, h, 0, 0, x, H);
      if (x < W) g.drawImage(v, w + w * x / W, 0, w * (W - x) / W, h, x, 0, W - x, H);
      box.classList.add('live');
    };
    var set = function (n) {
      at = Math.max(0, Math.min(100, n)); box.style.setProperty('--x', at + '%'); r.value = at;
      r.setAttribute('aria-valuetext', Math.round(at) + ' אחוז אחרי העריכה'); now.classList.toggle('off', at < 24); was.classList.toggle('off', at > 76); draw();
    };
    var use = function () { if (used) return; used = true; cancelAnimationFrame(hint); track('before_after_drag'); };
    var frame = function () { draw(); if (!v.paused) next(); };
    var next = function () { if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(frame); else requestAnimationFrame(frame); };
    // It starts at the moment the cover picture shows, and loops from the beginning.
    v.addEventListener('loadedmetadata', function () { v.currentTime = +v.getAttribute('data-from') || 0; }, { once: true });
    v.addEventListener('play', next); v.addEventListener('loadeddata', draw); v.addEventListener('seeked', draw);
    // A finger that moves up or down scrolls the page (touch-action in the css); sideways moves the handle. A tap moves it too.
    var move = function (e) { var b = box.getBoundingClientRect(); use(); set((e.clientX - b.left) / b.width * 100); };
    r.addEventListener('pointerdown', function (e) {
      down = { id: e.pointerId, x: e.clientX, on: e.pointerType === 'mouse' };
      if (down.on) { e.preventDefault(); r.focus({ preventScroll: true }); move(e); }
      try { r.setPointerCapture(e.pointerId); } catch (x) {}
    });
    r.addEventListener('pointermove', function (e) { if (!down || down.id !== e.pointerId) return; if (Math.abs(e.clientX - down.x) > 5) down.on = true; if (down.on) move(e); });
    r.addEventListener('pointerup', function (e) { if (down && down.id === e.pointerId) move(e); down = null; });
    r.addEventListener('pointercancel', function () { down = null; });
    r.addEventListener('input', function () { if (!down) { use(); set(+r.value); } });
    // Once, when it is first seen, the handle moves a little to show that it can be dragged.
    var sway = function () { var t0 = performance.now(); (function step(t) { if (used) return; var k = Math.min(1, (t - t0) / 2400); set(50 + 22 * Math.sin(k * Math.PI * 2) * (1 - k * .3)); if (k < 1) hint = requestAnimationFrame(step); else set(50); })(t0); };
    var load = function () { if (!v.src) { v.src = v.getAttribute('data-src'); v.preload = 'auto'; } };
    set(50);
    if (!IO) { load(); return; }
    new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { load(); o.disconnect(); } }, { rootMargin: '300px 0px' }).observe(box);
    var seen = false, on = false;
    document.addEventListener('visibilitychange', function () { if (!document.hidden && on && !still) play(v); });
    new IntersectionObserver(function (es) {
      on = es[0].isIntersecting; if (!on) { v.pause(); return; }
      if (still) return;
      load(); play(v); if (!seen) { seen = true; sway(); }
    }, { threshold: .35 }).observe(box);
  })();

  // The demo: a picture with one play button. The film is fetched on the tap and plays with sound; the browser's own bar
  // is there for pause and full screen. When it ends the picture and the button come back.
  var d = $('demo-v'), go1 = $('demo-go');
  go1.onclick = function () {
    d.src = d.getAttribute(innerWidth * Math.min(devicePixelRatio || 1, 2) < 1100 ? 'data-small' : 'data-src');
    d.controls = true; go1.hidden = true; hear(d); d.focus({ preventScroll: true });
  };
  d.addEventListener('ended', function () {
    if (document.fullscreenElement) document.exitFullscreen(); if (d.webkitDisplayingFullscreen) d.webkitExitFullscreen();
    d.controls = false; go1.hidden = false; d.removeAttribute('src'); d.load();
  });

  // The sliding videos: only the middle one plays, and it moves on when the video ends. Files are fetched one at a time,
  // once the section is about to come on screen.
  var L = S.videos || [], N = L.length, cur = 0, near = false, sound = false, car = $('car'), cards = [], dots = [], drag = null, moved = false;
  if (!N) $('gallery').hidden = true;
  else {
    var snd = document.createElement('button'); snd.type = 'button'; snd.className = 'snd'; snd.innerHTML = all('[data-sound]')[0].innerHTML;
    snd.onclick = function (e) { e.stopPropagation(); var v = cards[cur].querySelector('video'); if (!v) return; sound = v.muted; if (sound) hear(v); else v.muted = true; };
    L.forEach(function (x, i) {
      var c = document.createElement('div'); c.className = 'sl'; c.style.backgroundImage = 'url(' + JSON.stringify(x.poster) + ')'; c.onclick = function () { if (!moved && i !== cur) go(i); }; car.appendChild(c); cards.push(c);
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'סרטון ' + (i + 1) + ' מתוך ' + N); b.onclick = function () { go(i); }; $('car-dots').appendChild(b); dots.push(b);
    });
    var lay = function () {
      var m = innerWidth < 640;
      cards.forEach(function (c, i) {
        var off = i - cur; if (off > N / 2) off -= N; if (off < -N / 2) off += N; var ab = Math.abs(off), sg = Math.sign(off), hide = ab > (m ? 1 : 2);
        c.style.transform = 'translateX(' + off * (m ? 120 : 230) + 'px) translateZ(' + -ab * (m ? 160 : 120) + 'px) rotateY(' + -sg * Math.min(ab, 1) * 40 + 'deg) scale(' + (m ? .86 : 1) + ')';
        c.style.zIndex = 10 - ab; c.style.opacity = hide ? 0 : 1; c.style.visibility = hide ? 'hidden' : ''; c.classList.toggle('on', !off); c.setAttribute('aria-hidden', !!off);
        c.style.setProperty('--l', off > 0 ? Math.min(.7, ab * .45) : 0); c.style.setProperty('--r', off < 0 ? Math.min(.7, ab * .45) : 0);
        dots[i].classList.toggle('on', !off); dots[i].setAttribute('aria-current', !off);
      });
      $('car-cap').textContent = (S.notes || {})[L[cur].note] || '';
    };
    var show = function () {
      cards.forEach(function (c, i) { var v = c.querySelector('video'); if (v && i !== cur) { v.pause(); v.remove(); } });
      if (!near) return;
      var c = cards[cur], v = c.querySelector('video');
      if (!v) {
        v = document.createElement('video'); v.id = 'gallery-' + (cur + 1); v.playsInline = true; v.muted = !sound; v.poster = L[cur].poster; v.src = L[cur].src; v.controls = still;
        v.addEventListener('volumechange', function () { snd.querySelector('span').textContent = v.muted ? 'הפעלת סאונד' : 'השתקה'; if (v.muted && !v.paused && document.contains(v)) sound = false; });
        v.addEventListener('ended', function () { go(cur + 1); }); c.appendChild(v); if (!still) c.appendChild(snd);
        snd.querySelector('span').textContent = sound ? 'השתקה' : 'הפעלת סאונד';
      }
      if (!still) play(v);
    };
    var go = function (i) { cur = (i + N) % N; lay(); show(); };
    $('car-next').onclick = function () { go(cur + 1); }; $('car-prev').onclick = function () { go(cur - 1); };
    car.addEventListener('pointerdown', function (e) { drag = e.clientX; moved = false; });
    addEventListener('pointerup', function (e) { if (drag === null) return; var x = e.clientX - drag; drag = null; if (Math.abs(x) > 40) { moved = true; go(cur + (x < 0 ? 1 : -1)); } });
    addEventListener('pointercancel', function () { drag = null; });
    addEventListener('resize', lay); lay();
    if (IO) new IntersectionObserver(function (es) { near = es[0].isIntersecting; var v = cards[cur].querySelector('video'); if (near) show(); else if (v) v.pause(); }, { rootMargin: '150px 0px' }).observe(car);
    else { near = true; show(); }
  }

  // The buy bar on phones: after the first button, and not beside the price.
  var bar = $('sticky');
  if (IO) {
    var vis = { a: true, b: false }, set = function () { bar.classList.toggle('on', !vis.a && !vis.b); };
    new IntersectionObserver(function (es) { vis.a = es[0].isIntersecting || es[0].boundingClientRect.top > 0; set(); }).observe($('hero-cta'));
    var pio = new IntersectionObserver(function (es) {
      vis.b = es[0].isIntersecting; set();
      if (vis.b && !pio.done) { pio.done = true; if (window.plausible) window.plausible('product_viewed'); }
    }, { rootMargin: '0px 0px -25% 0px' });
    pio.observe($('pricing'));
  }
})();
