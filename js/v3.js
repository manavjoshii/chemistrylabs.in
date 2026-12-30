(function () {
  'use strict';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(pointer:fine)').matches;
  var curtainUp = document.documentElement.classList.contains('curtain-first');
  addEventListener('curtainup', function () { curtainUp = false; });
  function afterCurtain(fn) { if (curtainUp) addEventListener('curtainup', fn, { once: true }); else fn(); }
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };

  /* ── Arrivals ─────────────────────────────────────────── */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' }) : null;
  document.querySelectorAll('[data-up],.float').forEach(function (el) { if (io && !calm) io.observe(el); else el.classList.add('on'); });


  /* ── Hero: objects drop into the sentence and can be thrown ── */
  var hero = document.querySelector('.hero'), things = [], moon = hero && hero.querySelector('.moon'), world = { w: 0, h: 0, awake: false, on: true };
  function spark(x, y) {
    if (hero.querySelectorAll('.spark').length > 4) return;
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 48 48'); s.setAttribute('class', 'spark');
    s.innerHTML = '<path d="M24 4v11M24 33v11M4 24h11M33 24h11M10 10l8 8M30 30l8 8M38 10l-8 8M18 30l-8 8"/>';
    s.style.left = x + 'px'; s.style.top = y + 'px'; hero.appendChild(s);
    setTimeout(function () { s.remove(); }, 520);
  }
  function measure() {
    var h = hero.getBoundingClientRect(); world.w = h.width; world.h = h.height;
    var fs = parseFloat(getComputedStyle(hero.querySelector('h1')).fontSize);
    things.forEach(function (b) {
      var r = b.slot.getBoundingClientRect();
      b.sx = r.left - h.left + r.width / 2; b.sy = r.top - h.top + r.height / 2 - fs * 0.02;
      var ratio = (b.el.naturalWidth || 1) / (b.el.naturalHeight || 1), H = fs * b.k;
      b.h = H; b.w = H * ratio;
      b.el.style.width = b.w + 'px'; b.el.style.height = b.h + 'px';
      b.r = Math.max(b.w, b.h) * 0.42;
    });
  }
  /* The black first screen, 30 Dec 2026: the objects fall towards the moon, slowly, and bounce and roll on it. The moon's circle was measured on its photographs. */
  var ball = null;
  function moonAt() { var m = moon.getBoundingClientRect(), h = hero.getBoundingClientRect(), up = matchMedia('(max-aspect-ratio:1/1)').matches; ball = up ? { x: m.left - h.left + m.width * .498, y: m.top - h.top + m.height * .886, r: m.width * .5444 } : { x: m.left - h.left + m.width * .492, y: m.top - h.top + m.height * 1.33, r: m.width * .499 }; }
  function orbit(a, now) {
    var dx = a.x - ball.x, dy = a.y - ball.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, edge = ball.r + a.h * .4;
    a.vx -= ux * .1; a.vy -= uy * .1; a.x += a.vx; a.y += a.vy; a.a += a.va; a.va *= .996;
    dx = a.x - ball.x; dy = a.y - ball.y; d = Math.hypot(dx, dy) || 1; ux = dx / d; uy = dy / d;
    if (d < edge) { a.x = ball.x + ux * edge; a.y = ball.y + uy * edge; var n = a.vx * ux + a.vy * uy, s = (a.vy * ux - a.vx * uy) * .985; n = n < -.5 ? -n * .55 : 0; a.vx = ux * n - uy * s; a.vy = uy * n + ux * s; a.va = a.va * .8 + s / (a.h * .5) * .2; }
    if (a.y > world.h + a.h || a.x < -a.w || a.x > world.w + a.w || now > a.home) a.loose = false;
  }
  function kick() { if (!world.awake && world.on) { world.awake = true; requestAnimationFrame(step); } }
  var lastTick = 0;
  function step(now) {
    if (!world.on) { world.awake = false; return; }
    var busy = 0; if (moon) moonAt();
    things.forEach(function (a) {
      if (a.delay > now) { busy++; return; }
      if (a.held) {
        var nx = a.x + (a.hx - a.x) * 0.4, ny = a.y + (a.hy - a.y) * 0.4;
        a.vx = nx - a.x; a.vy = ny - a.y; a.x = nx; a.y = ny; a.va *= 0.85;
      } else if (a.loose && moon) { orbit(a, now);
      } else if (a.loose) {
        a.vy += 0.42; a.vx *= 0.996; a.vy *= 0.996; a.va *= 0.99;
        a.x += a.vx; a.y += a.vy; a.a += a.va;
        if (a.x < a.r * 0.6) { a.x = a.r * 0.6; a.vx = Math.abs(a.vx) * 0.55; a.va += a.vy * 0.003; }
        if (a.x > world.w - a.r * 0.6) { a.x = world.w - a.r * 0.6; a.vx = -Math.abs(a.vx) * 0.55; a.va -= a.vy * 0.003; }
        if (a.y > world.h - a.h * 0.45) {
          a.y = world.h - a.h * 0.45;
          a.vy = -Math.abs(a.vy) * 0.42; a.vx *= 0.9; a.va = a.va * 0.7 + a.vx * 0.004;
        }
        /* it flies home on its own after a moment */
        if (now > a.home) a.loose = false;
      } else {
        a.vx = (a.vx + (a.sx - a.x) * 0.05) * 0.82; a.vy = (a.vy + (a.sy - a.y) * 0.05) * 0.82;
        a.va = (a.va + (a.rest - a.a) * 0.05) * 0.8;
        a.x += a.vx; a.y += a.vy; a.a += a.va;
        if (!a.landed && Math.abs(a.y - a.sy) < 10) { a.landed = true; }
      }
    });
    for (var i = 0; i < things.length; i++) for (var j = i + 1; j < things.length; j++) {
      var a = things[i], b = things[j];
      if (!(a.loose || a.held || b.loose || b.held)) continue;
      if (a.delay > now || b.delay > now) continue;
      var dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, min = (a.r + b.r) * 0.9;
      if (d >= min) continue;
      var ux = dx / d, uy = dy / d, over = (min - d) / 2;
      if (!a.held) { a.x -= ux * over; a.y -= uy * over; }
      if (!b.held) { b.x += ux * over; b.y += uy * over; }
      var rel = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy;
      if (rel < 0) {
        var imp = -rel * 0.86;
        if (!a.held) { a.vx -= ux * imp; a.vy -= uy * imp; a.va -= uy * imp * 0.008; }
        if (!b.held) { b.vx += ux * imp; b.vy += uy * imp; b.va += uy * imp * 0.008; }
        if (-rel > 2.5) {
          /* whatever gets hit comes out of the sentence too */
          [a, b].forEach(function (x) { if (!x.held && !x.loose) { x.loose = true; } x.home = now + (moon ? 8000 : 2400); });
          if (now - lastTick > 70) { spark(a.x + ux * a.r * 0.8, a.y + uy * a.r * 0.8); lastTick = now; }
        }
      }
    }
    things.forEach(function (a) {
      if (a.delay > now) return;
      a.el.style.visibility = 'visible';
      a.el.style.transform = 'translate3d(' + (a.x - a.w / 2).toFixed(1) + 'px,' + (a.y - a.h / 2).toFixed(1) + 'px,0) rotate(' + a.a.toFixed(3) + 'rad)';
      if (a.held || a.loose || Math.abs(a.vx) + Math.abs(a.vy) > 0.05 || Math.abs(a.x - a.sx) + Math.abs(a.y - a.sy) > 0.4 || Math.abs(a.a - a.rest) > 0.002) busy++;
    });
    if (busy) requestAnimationFrame(step); else world.awake = false;
  }
  if (hero) {
    var els = [].slice.call(hero.querySelectorAll('.thing'));
    var start = function () {
      var t0 = performance.now();
      things = els.map(function (el, i) {
        var slot = hero.querySelector('[data-slot="' + el.dataset.for + '"]');
        var b = { el: el, slot: slot, k: parseFloat(el.dataset.k) || 1.2, rest: parseFloat(el.dataset.rest) || 0, x: 0, y: -240 - i * 40, vx: 0, vy: 0, a: (i % 2 ? 1 : -1) * 0.5, va: 0, hx: 0, hy: 0, held: false, loose: false, home: 0, landed: false, delay: t0 + 350 + i * 170, sx: 0, sy: 0, w: 0, h: 0, r: 0 };
        el.style.visibility = 'hidden';
        return b;
      });
      measure();
      things.forEach(function (b) { b.x = b.sx; });
      if (calm) { things.forEach(function (b) { b.y = b.sy; b.a = b.rest; b.el.style.visibility = 'visible'; b.el.style.transform = 'translate3d(' + (b.x - b.w / 2) + 'px,' + (b.y - b.h / 2) + 'px,0) rotate(' + b.rest + 'rad)'; }); return; }
      things.forEach(function (b) {
        var moved = false, sx0 = 0, sy0 = 0;
        b.el.addEventListener('dragstart', function (e) { e.preventDefault(); });
        b.el.addEventListener('pointerdown', function (e) {
          var r = hero.getBoundingClientRect(); sx0 = e.clientX; sy0 = e.clientY; moved = false;
          b.held = true; b.hx = e.clientX - r.left; b.hy = e.clientY - r.top; b.el.classList.add('held');
          try { b.el.setPointerCapture(e.pointerId); } catch (x) {}
          kick();
        });
        b.el.addEventListener('pointermove', function (e) {
          if (!b.held) return;
          var r = hero.getBoundingClientRect(); b.hx = e.clientX - r.left; b.hy = e.clientY - r.top;
          if (Math.abs(e.clientX - sx0) + Math.abs(e.clientY - sy0) > 6) moved = true;
        });
        var drop = function (e) {
          if (!b.held) return;
          b.held = false; b.loose = true; b.home = performance.now() + (moon ? 8000 : 2200); b.el.classList.remove('held');
          if (!moved && e.type !== 'pointercancel') { b.vy = moon ? -3.4 - Math.random() : -15 - Math.random() * 4; b.vx = (Math.random() - 0.5) * (moon ? 4 : 12); b.va = (Math.random() - 0.5) * (moon ? .06 : .2); if (navigator.vibrate) navigator.vibrate(8); }
          kick();
        };
        b.el.addEventListener('pointerup', drop); b.el.addEventListener('pointercancel', drop);
      });
      kick();
      addEventListener('resize', function () { measure(); kick(); });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); kick(); });
      new IntersectionObserver(function (es) { world.on = es[0].isIntersecting; kick(); }).observe(hero);
    };
    /* Start when all four have loaded, or after 2.5 seconds on a slow connection; a late image resizes itself */
    var left = els.length, began = false, go = function () { if (began) return; afterCurtain(function () { if (began) return; began = true; start(); }); };
    var one = function () { if (--left <= 0) go(); else if (began) { measure(); kick(); } };
    setTimeout(go, 2500);
    els.forEach(function (p) { if (p.complete && p.naturalWidth) one(); else { p.addEventListener('load', one); p.addEventListener('error', one); } });
  }

  /* ── The hooks: each card's object wakes when its card arrives ── */
  var hookCards = document.querySelectorAll('.hooked');
  if ('IntersectionObserver' in window) {
    var hookIO = new IntersectionObserver(function (es) { es.forEach(function (e) {
      if (e.intersectionRatio >= 0.55) e.target.classList.add('live');
      else if (e.intersectionRatio < 0.1) e.target.classList.remove('live');
    }); }, { threshold: [0, 0.1, 0.55] });
    hookCards.forEach(function (c) { hookIO.observe(c); });
  } else hookCards.forEach(function (c) { c.classList.add('live'); });

  /* Build Club: try to swallow the moon. It comes back. */
  document.querySelectorAll('.feast__moon').forEach(function (moon) {
    var bites = [], bitten = 0;
    var setBites = function () { var m = bites.join(','); moon.style.webkitMaskImage = m; moon.style.maskImage = m; };
    moon.addEventListener('click', function (e) {
      var r = moon.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, R = r.width * 0.13;
      if (++bitten > 8) {
        bitten = 0; bites = []; setBites(); moon.classList.remove('back'); void moon.offsetWidth; moon.classList.add('back');
        return;
      }
      [[0, 0, 1], [-0.8, 0.5, 0.75], [0.8, 0.5, 0.75], [0, 1, 0.7]].forEach(function (b) {
        var rad = R * b[2]; bites.push('radial-gradient(circle at ' + (x + b[0] * R).toFixed(1) + 'px ' + (y + b[1] * R).toFixed(1) + 'px, transparent ' + rad.toFixed(1) + 'px, #000 ' + (rad + 1).toFixed(1) + 'px)');
      });
      setBites();
    });
  });

  /* ── The room: you stand inside a sphere of photographs (20 Nov; 30 Dec: fewer and bigger, and some of them move) ──
     Each row is a ring that turns at its own pace. Drag anywhere to spin the whole room. Point at a picture and it opens
     whole while its ring slows to a stop; on touch, tap to open and tap again or anywhere else to close.
     A tile takes its picture the moment it slides into view, from the ones not already on screen (two of the same group
     count as one), so the same picture is almost never seen twice at once. Rows keep the brand order: whole rooms on top,
     faces in the middle, people building below. Clips are silent and play only while they are on screen. */
  (function () {
    var wall = document.querySelector('.wall'); if (!wall) return;
    var room = wall.parentNode, lens = document.createElement('div'), lin = document.createElement('div'), limg = new Image(), lvid = document.createElement('video');
    lens.className = 'lens'; lin.className = 'lens__in'; limg.alt = ''; lvid.muted = lvid.loop = lvid.playsInline = true; lvid.setAttribute('aria-hidden', 'true'); lin.appendChild(limg); lin.appendChild(lvid); lens.appendChild(lin); room.appendChild(lens);
    wall.classList.add('in3d');
    var ROWS = 5, TILES = 12, G = 5, K = 3, P = 700, R = 2100, A = .15, AX = .15, T = 90, W = 0, H = 0, spin = 0, sv = 0, dragging = false, ready = false, on = false;
    var still = calm || !!(navigator.connection && navigator.connection.saveData);
    /* id: [width / height, band, weight, group, clip, place, focus height] */
    var META = JSON.parse(wall.getAttribute('data-photos') || '{}'), IDS = Object.keys(META), used = {}, clips = 0;
    var BIAS = { top: { R: 3, G: 3, F: 1, B: 1, D: .6 }, mid: { F: 3, B: 1.4, R: .7, G: .5, D: .8 }, low: { B: 2.4, D: 2, F: 1, R: .8, G: .5 } };
    function src(id) { return '/img/wall/b/' + id + '.webp'; }
    wall.textContent = '';
    var rows = []; for (var n = 0; n < ROWS; n++) {
      var el = document.createElement('div'), track = document.createElement('div'), tiles = []; el.className = 'wall__row'; track.className = 'wall__track'; el.appendChild(track); wall.appendChild(el);
      for (var q = 0; q < TILES; q++) { var tile = document.createElement('span'), pic = new Image(); tile.className = 'wall__tile'; pic.alt = ''; pic.draggable = false; tile.appendChild(pic); tile._pic = pic; tile.style.visibility = 'hidden'; track.appendChild(tile); tiles.push(tile); }
      rows.push({ i: n, el: el, track: track, tiles: tiles, lat: n - (ROWS - 1) / 2, dir: n % 2 ? 1 : -1, sp: 0.018 + 0.012 * ((n * 4) % 7) / 6, x: (n * 137) % 400, s: 1, aim: 1, show: true });
    }
    /* Pictures load once the wall is a screen away, so a tile that changes picture changes at once */
    function feed() { if (ready) return; ready = true; rows.forEach(function (r) { r.tiles.forEach(function (im) { if (im._id) fill(im); }); }); IDS.forEach(function (id) { new Image().src = src(id); }); }
    function fill(im) {
      var m = META[im._id]; im._pic.src = src(im._id); im._pic.style.objectPosition = '50% ' + m[6] + '%';
      if (m[4] && !still && !im._mov) { var v = im._mov = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('aria-hidden', 'true'); v.src = '/img/wall/b/' + im._id + '.mp4'; im.appendChild(v); if (on) play(v); }
    }
    function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    function moving(go) { rows.forEach(function (r) { r.tiles.forEach(function (im) { if (im._mov) { if (go) play(im._mov); else im._mov.pause(); } }); }); }
    function pick(r, k) {
      var n = r.tiles.length, nb = [r.tiles[(k + 1) % n]._id, r.tiles[(k + n - 1) % n]._id].filter(Boolean).map(function (id) { return META[id][5]; });
      var band = r.i < 2 ? 'top' : r.i < 3 ? 'mid' : 'low', max = W < 700 ? 3 : 5, best = null, bs = -1, spare = null, ss = 1e9;
      IDS.forEach(function (id) {
        var m = META[id], u = used[m[3]] || 0, sc = BIAS[band][m[1]] * m[2] * (.45 + Math.random()) * (nb.indexOf(m[5]) < 0 ? 1 : .3);
        if (m[4] && clips >= max) return;
        if (!u) { if (sc > bs) { bs = sc; best = id; } } else if (u - sc / 100 < ss) { ss = u - sc / 100; spare = id; }
      });
      return best || spare;
    }
    function enter(r, k) {
      var im = r.tiles[k], id = pick(r, k), m = META[id]; im._id = id; used[m[3]] = (used[m[3]] || 0) + 1; if (m[4]) clips++;
      im.setAttribute('data-id', id); im.setAttribute('data-r', m[0]); if (ready) fill(im);
    }
    function leave(im) {
      if (!im._id) return; var m = META[im._id]; used[m[3]]--; if (m[4]) clips--; im._id = null;
      if (im._mov) { im._mov.pause(); im._mov.removeAttribute('src'); im._mov.load(); im._mov.remove(); im._mov = null; }
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { o.disconnect(); feed(); } }, { rootMargin: '100% 0px' }).observe(wall); else feed();

    /* The eye sits P from the screen, where P is half the wall's longer side. The sphere's radius is K times that, so its centre is far
       behind the viewer and the wall reads almost flat, curving gently at the edges like a horizon. A tile spans A radians down and AX across. */
    function fac(z) { return P / (P - z); }
    function size() {
      W = wall.clientWidth; H = wall.clientHeight; P = Math.max(W, H) / 2; R = P * K; var small = W < 700; A = H / (small ? 3.12 : 3.04) / R; AX = A * (small ? .94 : 1.32); T = R * A - G;
      wall.style.perspective = P.toFixed(1) + 'px'; room.style.setProperty('--t', T.toFixed(1) + 'px'); room.style.setProperty('--tw', (R * AX - G).toFixed(1) + 'px');
      rows.forEach(function (r) {
        r.phi = r.lat * A; r.rc = R * Math.cos(r.phi); r.L = r.tiles.length * R * AX;
        var n = Math.max(Math.abs(r.phi) - A / 2, 0);
        r.show = R * Math.sin(n) * fac(R * (1 - Math.cos(n))) < H / 2 - 4; r.el.style.display = r.show ? '' : 'none';
        if (!r.show) r.tiles.forEach(function (im) { if (im._v) { leave(im); im._v = false; im.style.visibility = 'hidden'; } });
      });
    }
    /* A tile is drawn only while some of it is on screen, and never once it swings close to the eye */
    function seen(r, a) {
      if (Math.abs(a) > 1.3) return false;
      var z = R * (1 - Math.cos(r.phi) * Math.cos(a)); if (z > P * .7) return false;
      var f = fac(z), x = R * Math.cos(r.phi) * Math.sin(a) * f, y = R * Math.sin(r.phi) * f;
      return Math.abs(x) - R * AX * .54 * f < W / 2 && Math.abs(y) - T * .54 * f < H / 2 + 2;
    }
    function lay(r) {
      var loop = r.L / r.rc, half = loop / 2, tail = 'rotateX(' + r.phi.toFixed(4) + 'rad) translateZ(' + (-R).toFixed(1) + 'px)';
      for (var k = 0; k < r.tiles.length; k++) {
        var a = (r.x + k * R * AX) / r.rc + spin; a = ((a + half) % loop + loop) % loop - half;
        var im = r.tiles[k], vis = seen(r, a);
        if (vis !== !!im._v) { if (vis) enter(r, k); else leave(im); im.style.visibility = vis ? '' : 'hidden'; im._v = vis; }
        if (vis) im.style.transform = 'translateZ(' + R.toFixed(1) + 'px) rotateY(' + a.toFixed(4) + 'rad) ' + tail;
      }
    }
    function rowOf(img) { for (var k = 0; k < rows.length; k++) if (rows[k].track === img.parentNode) return rows[k]; }

    var open = null, last = 0, snap = false, L = { x: 0, y: 0, w: 0, h: 0 };
    function target(img) {
      var rb = room.getBoundingClientRect(), tb = img.getBoundingClientRect(), ar = +img.getAttribute('data-r') || 1;
      var big = Math.min(Math.max(T * 1.9, 260), 640, innerWidth * .86, rb.height * .74), w = ar >= 1 ? big : big * ar, h = ar >= 1 ? big / ar : big;
      var x = tb.left - rb.left + tb.width / 2 - w / 2, y = tb.top - rb.top + tb.height / 2 - h / 2;
      return { x: Math.min(Math.max(x, 8), rb.width - w - 8), y: Math.min(Math.max(y, 8), rb.height - h - 8), w: w, h: h };
    }
    function follow(dt) {
      var g = target(open.img), k = snap ? 1 : 1 - Math.exp(-dt / 70); snap = false;
      L.x += (g.x - L.x) * k; L.y += (g.y - L.y) * k; L.w += (g.w - L.w) * k; L.h += (g.h - L.h) * k;
      lens.style.transform = 'translate3d(' + L.x.toFixed(1) + 'px,' + L.y.toFixed(1) + 'px,0)'; lens.style.width = L.w.toFixed(1) + 'px'; lens.style.height = L.h.toFixed(1) + 'px';
    }
    /* The pop-up never shows a blurry tile blown up: it waits until the full photo has loaded, and if it never loads, nothing opens */
    var want = null;
    function show(img) {
      if ((open && open.img === img) || want === img) return;
      var r = rowOf(img), id = img._id, u = src(id), pre = new Image();
      want = img; rows.forEach(function (q) { q.aim = q === r ? 0 : 1; });
      pre.onload = function () { if (want === img && img._id === id && pre.naturalWidth) reveal(img, u); };
      pre.src = u;
    }
    function reveal(img, u) {
      var was = open; want = null; open = { img: img }; limg.src = u; limg.classList.add('in'); lvid.pause(); lvid.classList.toggle('in', !!img._mov);
      if (img._mov) { lvid.poster = u; lvid.src = img._mov.src; try { lvid.currentTime = img._mov.currentTime; } catch (e) {} play(lvid); }
      if (!was) { snap = true; follow(16); lens.classList.remove('on'); void lens.offsetWidth; lens.classList.add('on'); room.classList.add('lit'); }
    }
    function hide() { want = null; if (!open) { rows.forEach(function (q) { q.aim = 1; }); return; } open = null; lvid.pause(); rows.forEach(function (q) { q.aim = 1; }); lens.classList.remove('on'); room.classList.remove('lit'); }

    function frame(t) {
      var dt = last ? Math.min(t - last, 48) : 16; last = t;
      if (!dragging) { if (Math.abs(sv) > 1e-6) { spin += sv * dt; sv *= Math.pow(0.995, dt); } else sv = 0; }
      rows.forEach(function (r) {
        if (!r.show) return;
        r.s += (r.aim - r.s) * (1 - Math.exp(-dt / 160));
        if (!calm) r.x = (r.x + r.dir * r.sp * r.s * dt) % r.L;
        lay(r);
      });
      if (open && !open.img._v) hide(); if (open) follow(dt);
      if (on) requestAnimationFrame(frame); else last = 0;
    }

    /* Point, drag, tap */
    var down = false, sx = 0, lx = 0, lt = 0;
    wall.addEventListener('pointerover', function (e) { var img = e.pointerType === 'mouse' && !down && e.target.closest('.wall__tile'); if (img) show(img); });
    wall.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !down) hide(); });
    document.addEventListener('pointerdown', function (e) { if (open && e.pointerType !== 'mouse' && !wall.contains(e.target)) hide(); }, true);
    wall.addEventListener('pointerdown', function (e) { down = true; dragging = false; sv = 0; sx = lx = e.clientX; lt = performance.now(); try { wall.setPointerCapture(e.pointerId); } catch (x) {} });
    wall.addEventListener('pointermove', function (e) {
      if (!down) return;
      if (!dragging && Math.abs(e.clientX - sx) > 6) { dragging = true; wall.classList.add('held'); hide(); }
      if (!dragging) return;
      var d = e.clientX - lx, n = performance.now(); spin -= d / R; sv = -d / R / Math.max(n - lt, 8); lx = e.clientX; lt = n;
    });
    wall.addEventListener('pointerup', function (e) {
      if (!down) return; down = false; wall.classList.remove('held');
      if (dragging) { dragging = false; if (performance.now() - lt > 80) sv = 0; return; }
      if (e.pointerType === 'mouse') return;
      var hit = document.elementFromPoint(e.clientX, e.clientY), img = hit && hit.closest && hit.closest('.wall__tile');
      if (img && !(open && open.img === img)) show(img); else hide();
    });
    wall.addEventListener('pointercancel', function () { down = false; dragging = false; wall.classList.remove('held'); });

    size(); rows.forEach(lay); addEventListener('resize', size);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { var was = on; on = es[0].isIntersecting; if (on && !was) requestAnimationFrame(frame); if (on !== was) moving(on); if (!on) hide(); }).observe(wall);
    else { on = true; requestAnimationFrame(frame); }
  })();

  /* ── The deck: each card slides up over the last; the one underneath settles back ── */
  var deck = document.querySelector('.deck'), xcards = [].slice.call(document.querySelectorAll('.xcard')), snaps = [], tabLinks = [].slice.call(document.querySelectorAll('.tabs a'));
  function natural(i) { var y = deck.getBoundingClientRect().top + scrollY + 14; for (var k = 0; k < i; k++) y += xcards[k].offsetHeight + 26; return y; }
  function placeSnaps() {
    if (!deck) return;
    var top0 = deck.getBoundingClientRect().top + scrollY;
    if (!snaps.length) xcards.forEach(function () { var s = document.createElement('span'); s.className = 'snap'; deck.appendChild(s); snaps.push(s); });
    xcards.forEach(function (c, i) { var st = parseFloat(getComputedStyle(c).top) || 0; snaps[i].style.top = (natural(i) - st - top0) + 'px'; });
  }
  function layoutDeck() {
    var H = innerHeight;
    xcards.forEach(function (c, i) {
      var next = xcards[i + 1], p = 0;
      if (next) { var r = next.getBoundingClientRect(), st = parseFloat(getComputedStyle(next).top) || 0; p = clamp(1 - (r.top - st) / (H - st), 0, 1); }
      c.style.transform = p > 0 ? 'scale(' + (1 - p * 0.05).toFixed(4) + ')' : '';
      c.style.setProperty('--dim', (p * 0.34).toFixed(3));
    });
    if (!deck) return;
    var cur = '', dr = deck.getBoundingClientRect();
    if (dr.bottom > H * 0.5) xcards.forEach(function (c) { if (c.dataset.tab && c.getBoundingClientRect().top < H * 0.5) cur = c.dataset.tab; });
    if (cur !== hereTab) { hereTab = cur; tabLinks.forEach(function (a) { a.classList.toggle('is-here', a.dataset.tab === cur); }); }
  }
  var hereTab = '';
  if (deck) { placeSnaps(); addEventListener('resize', placeSnaps); addEventListener('load', placeSnaps); }

  /* ── Why: elements go in, the flask fills, the stamp lands ── */
  var why = document.querySelector('.why'), whyWords = [], whyLine = null, level = null, whyStamp = null, drops = [];
  if (why) {
    var text = why.querySelector('.why__text');
    [].slice.call(text.childNodes).forEach(function (node) {
      var isEnd = node.nodeType === 1, frag = document.createDocumentFragment(), holder = frag;
      if (isEnd) { var line = document.createElement('strong'); line.className = 'endline'; frag.appendChild(line); holder = line; whyLine = line; }
      node.textContent.split(/(\s+)/).forEach(function (w) {
        if (!w) return;
        if (/^\s+$/.test(w)) { holder.appendChild(document.createTextNode(' ')); return; }
        var s = document.createElement('span'); s.textContent = w; holder.appendChild(s); whyWords.push(s);
      });
      text.replaceChild(frag, node);
    });
    level = why.querySelector('[data-level]'); whyStamp = why.querySelector('.stamp'); drops = [].slice.call(why.querySelectorAll('.drop'));
  }
  function layoutWhy() {
    if (!why) return;
    var r = why.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight), 0, 1);
    if (whyLine) whyLine.classList.toggle('on', p > 0.72);
    drops.forEach(function (d, i) {
      var a = 0.04 + i * 0.1, t = clamp((p - a) / 0.14, 0, 1), y = -260 + t * t * 430, s = 1 - t * 0.62;
      d.style.opacity = t <= 0 || t >= 1 ? 0 : 1;
      d.style.transform = 'translate(-50%,' + y.toFixed(1) + '%) rotate(' + ((i % 2 ? 1 : -1) * (60 * t + 10)).toFixed(1) + 'deg) scale(' + s.toFixed(3) + ')';
    });
    if (level) level.style.transform = 'translateY(' + (100 * (1 - clamp((p - 0.1) / 0.72, 0, 1))).toFixed(1) + '%)';
    if (whyStamp) {
      var landed = p > 0.9;
      if (landed && !whyStamp.classList.contains('on')) { whyStamp.classList.add('on'); }
      if (!landed) whyStamp.classList.remove('on');
    }
  }

  /* ── Tabs and cards go to a slide's real place, even when it is pinned ── */
  function realTop(el) { var i = xcards.indexOf(el); return natural(i) - (parseFloat(getComputedStyle(el).top) || 0); }
  function goTo(t) { scrollTo({ top: xcards.indexOf(t) >= 0 ? realTop(t) : t.getBoundingClientRect().top + scrollY - 12, behavior: calm ? 'auto' : 'smooth' }); }
  tabLinks.forEach(function (a) {
    var href = a.getAttribute('href');
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      var hash = href.indexOf('#'), same = hash === 0 || (hash > 0 && href.slice(0, hash) === location.pathname);
      if (same) { var t = document.querySelector(href.slice(hash)); if (t) { e.preventDefault(); goTo(t); } }
    });
  });
  addEventListener('load', function () { if (location.hash.length > 1) { var t = document.querySelector(location.hash); if (t && xcards.indexOf(t) >= 0) scrollTo(0, realTop(t)); } });

  /* The floating logo takes the colour that reads on whatever is under it */
  addEventListener('load', function () { logoTone(); setTimeout(logoTone, 400); }); addEventListener('pageshow', function () { logoTone(); });
  var flo = document.querySelector('.flogo'), toneAt = 0;
  function logoTone() {
    if (!flo) return;
    var r = flo.getBoundingClientRect(), under = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2), el = null;
    for (var i = 0; i < under.length; i++) { if (!flo.contains(under[i])) { el = under[i]; break; } }
    flo.toggleAttribute('data-primary', !!(el && el.closest('.hero')));
    var over = el && el.closest('.film'); if (over && over.dataset.tone) { flo.dataset.tone = over.dataset.tone; return; }
    while (el && el !== document.documentElement) {
      var b = getComputedStyle(el).backgroundColor, m = b.match(/[\d.]+/g);
      if (m && (m.length < 4 || +m[3] > 0.5)) {
        var lin = function (v) { v /= 255; return v <= 0.04 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
        flo.dataset.tone = 0.2126 * lin(+m[0]) + 0.7152 * lin(+m[1]) + 0.0722 * lin(+m[2]) > 0.4 ? 'light' : 'dark'; return;
      }
      el = el.parentElement;
    }
    flo.dataset.tone = 'dark';
  }

  /* ── One scroll loop ──────────────────────────────────── */
  var raf = 0;
  function frame() {
    raf = 0;
    layoutDeck(); layoutWhy(); logoTone();
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(frame); }
  addEventListener('scroll', schedule, { passive: true }); addEventListener('resize', schedule); schedule();

  /* ── Dates come from the same files the forms read ───── */
  var IST = 5.5 * 36e5;
  function nice(iso, opts) { return new Date(iso + 'T06:00:00Z').toLocaleDateString('en-GB', Object.assign({ timeZone: 'Asia/Kolkata' }, opts)).replace(',', ''); }
  var NAMES = { content: 'Founder Content Practical', gtm: 'Go-to-market Practical', capital: 'Raising Capital Practical', app: 'Vibe Coding Practical' }, FC = '/practicals/founder-content/';
  try {
    var now = new Date(Date.now() + IST), day = now.getUTCDay(), first = day === 0 && now.getUTCHours() < 10 ? 0 : (7 - day) % 7 || 7, today = now.toISOString().slice(0, 10);
    var CITY = window.SMBC_CITY, PR = window.CHEM_PRACTICALS || [];
    var sundaysFrom = function (n) { var o = []; for (var w = 0; w < n; w++) o.push(new Date(now.getTime() + (first + w * 7) * 864e5).toISOString().slice(0, 10)); return o; };
    var citiesOn = function (d) { return ((CITY.cities ? CITY.cities(d) : [CITY.at(d)]) || []).filter(Boolean); };
    var clubs = CITY ? sundaysFrom(4).map(function (d) { return { d: d, name: citiesOn(d).join(' & '), href: '/apply/?to=club&date=' + d }; }).filter(function (x) { return x.name; }) : [];
    var nameOf = function (p) { return NAMES[p.id] || p.name; }, hrefOf = function (p) { return p.id === 'content' ? '/apply/?to=content&date=' + p.date : (p.href || '/practicals/'); };
    var pracs = PR.filter(function (p) { return p.date && p.date >= today; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).map(function (p) { return { d: p.date, name: nameOf(p), href: hrefOf(p) }; });
    var soonCities = ['Mumbai', 'Surat', 'Jaipur'].filter(function (n) { return !clubs.some(function (x) { return x.name.indexOf(n) >= 0; }); });
    var pill = function (x) { var a = document.createElement('a'); a.className = 'dpill'; a.href = x.href; a.innerHTML = '<b></b><em></em>'; a.querySelector('b').textContent = x.name; a.querySelector('em').textContent = nice(x.d, { weekday: 'short', day: 'numeric', month: 'short' }); return a; };
    document.querySelectorAll('[data-pills]').forEach(function (box) {
      var kind = box.dataset.pills, list = kind === 'club' ? clubs.slice(0, 3) : kind === 'practical' ? pracs.slice(0, 3) : clubs.slice(0, 2).map(function (x) { return { d: x.d, name: 'Build Club \u00b7 ' + x.name, href: x.href }; }).concat(pracs.slice(0, 1)).sort(function (a, b) { return a.d < b.d ? -1 : 1; });
      if (!list.length && (!soonCities.length || kind === 'practical')) { box.remove(); return; }
      if (box.dataset.lead) { var l = document.createElement('span'); l.className = 'pills__lead'; l.textContent = box.dataset.lead; box.appendChild(l); }
      list.forEach(function (x) { box.appendChild(pill(x)); });
      if (soonCities.length && kind !== 'practical') { var sp = document.createElement('span'); sp.className = 'dpill dpill--soon'; sp.innerHTML = '<b></b><em>Coming soon</em>'; sp.querySelector('b').textContent = soonCities.join(', '); box.appendChild(sp); }
    });
    /* a workshop shows its date when it has one, otherwise "Announcing soon" */
    document.querySelectorAll('[data-work]').forEach(function (el) {
      var p = PR.filter(function (q) { return q.id === el.dataset.work; })[0], em = el.querySelector('em');
      if (p && p.date && p.date >= today) { em.textContent = nice(p.date, { weekday: 'short', day: 'numeric', month: 'short' }); if (p.id === 'content') el.href = FC; }
    });
    /* The calendar is a periodic table. It reads in date order, left to right, top to bottom */
    var cal = document.querySelector('[data-calendar]');
    if (cal && CITY) {
      var SYM = { Ahmedabad: 'Ah', Mumbai: 'Mu', Jaipur: 'Ja', Surat: 'Su', content: 'Fc', gtm: 'Gt', capital: 'Rc', app: 'Vb', pricing: 'Pr', hiring: 'Hi' };
      var COL = { club: ['var(--sun)', 'var(--ink)'], practical: ['var(--pink)', 'var(--paper)'], vc: ['var(--copper)', 'var(--paper)'], re: ['var(--ink)', 'var(--paper)'] };
      var POS = [[1, 1], [1, 2], [2, 2], [7, 2], [8, 2], [1, 3], [2, 3], [7, 3], [8, 3], [1, 4], [2, 4], [3, 4], [4, 4], [5, 4], [6, 4], [7, 4], [8, 4]];
      var els = [];
      sundaysFrom(13).forEach(function (d, w) { var cs = citiesOn(d); if (!cs.length && w < 4 && !CITY.closedAt(d)) { els.push({ d: d, kind: 'club', s: 'Bc', name: 'Build Club', sub: 'City soon, 10 AM', href: '/apply/?to=club&date=' + d }); return; } if (cs.length) els.push({ d: d, kind: 'club', s: SYM[cs[0]] || cs[0].slice(0, 2), name: 'Build Club', sub: cs.join(' & ') + ', 10 AM', href: '/apply/?to=club&date=' + d, first: cs[0] }); });
      PR.forEach(function (p) { if (p.date && p.date >= today) els.push({ d: p.date, kind: 'practical', s: SYM[p.id] || p.name.slice(0, 2), name: nameOf(p), sub: p.city + ', ' + p.time, href: hrefOf(p), first: p.city }); });
      for (var mo = 1; mo <= 3; mo++) { var md = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + mo, 1)).toISOString().slice(0, 10); els.push({ d: md, kind: 'vc', s: 'Vc', name: 'Venture Catalyst', sub: 'First week', href: '/venture-catalyst/', month: true, top: '1\u20137' }); }
      els.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
      var peek = document.querySelector('.peek'), PHOTO = { Ahmedabad: '/img/rooms/a24.webp', Mumbai: '/img/rooms/m38.webp', Jaipur: '/img/rooms/j21.webp', Surat: '/img/rooms/s7.webp' };
      var cell = function (x, i, box) {
        var a = document.createElement('a'); a.className = 'el'; a.href = x.href; a.dataset.kind = x.kind;
        var c = COL[x.kind]; a.style.setProperty('--c', c[0]); a.style.setProperty('--t', c[1]); a.style.setProperty('--n', i);
        a.innerHTML = '<span class="el__n"></span><span class="el__m"></span><b class="el__s"></b><span class="el__name"></span><span class="el__sub"></span>';
        a.querySelector('.el__n').textContent = x.d && !x.month ? String(+x.d.slice(8)) : x.top || '';
        a.querySelector('.el__m').textContent = x.d ? nice(x.d, { month: 'short' }) : '';
        a.querySelector('.el__s').textContent = x.s; a.querySelector('.el__name').textContent = x.name; a.querySelector('.el__sub').textContent = x.sub;
        if (peek && fine && x.first) {
          a.addEventListener('pointerenter', function () { peek.src = PHOTO[x.first] || PHOTO.Ahmedabad; peek.classList.add('on'); });
          a.addEventListener('pointerleave', function () { peek.classList.remove('on'); });
          a.addEventListener('pointermove', function (e) { peek.style.transform = 'translate3d(' + (e.clientX + 22) + 'px,' + (e.clientY - 90) + 'px,0) rotate(-3deg)'; });
        }
        box.appendChild(a); return a;
      };
      els.forEach(function (x, i) {
        var a = cell(x, i, cal), p = POS[i];
        if (p) { a.style.setProperty('--dc', p[0]); a.style.setProperty('--dr', p[1]); }
        if (i === 0) a.classList.add('el--first');
      });
      POS.slice(els.length).forEach(function (p) { var g = document.createElement('i'); g.className = 'el el--ghost'; g.style.setProperty('--dc', p[0]); g.style.setProperty('--dr', p[1]); cal.appendChild(g); });
      var re = cell({ kind: 're', s: 'Re', name: 'Reactions', sub: 'Members only', href: '/apply/?for=reactions', top: '' }, els.length, cal);
      re.classList.add('el--re'); re.style.setProperty('--dc', 8); re.style.setProperty('--dr', 1);
      var soon = document.querySelector('[data-soon]');
      if (soon) {
        ['content', 'gtm', 'capital', 'app'].forEach(function (id, i) {
          var p = PR.filter(function (q) { return q.id === id; })[0];
          if (p && p.date) return;
          cell({ kind: 'practical', s: SYM[id], name: NAMES[id], sub: 'Announcing soon', href: '/practicals/#' + id }, els.length + i, soon);
        });
        soonCities.forEach(function (n, i) { cell({ kind: 'club', s: SYM[n], name: 'Build Club', sub: n + ', coming soon', href: '/apply/?to=club&date=fluid' }, els.length + 6 + i, soon); });
      }
      document.querySelectorAll('[data-filter]').forEach(function (b) {
        b.addEventListener('click', function () {
          document.querySelectorAll('[data-filter]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          
          document.querySelectorAll('.el').forEach(function (e) { e.classList.toggle('dim', b.dataset.filter !== 'all' && e.dataset.kind !== b.dataset.filter && e.dataset.kind !== 're'); });
        });
      });
    }
    if (cal && !CITY) {
      var none = document.createElement('p'); none.className = 'pt__empty'; none.textContent = "The dates didn't load. Refresh the page to see them.";
      cal.appendChild(none); var soonBox = document.querySelector('[data-soon]'); if (soonBox) soonBox.style.display = 'none';
    }
    if (window.requestAnimationFrame) requestAnimationFrame(function () { if (typeof measure === 'function' && hero) { measure(); kick(); } });
  } catch (e) { /* the page still reads without the dates */ }

  /* The slot machine: the same one as in the first sentence. Pull the lever and the names land in a new order, and on the third pull the second row is yours. On the page that doesn't exist it keeps landing on 4 0 4, until the third pull pays out */
  document.querySelectorAll('.machine').forEach(function (machine) {
    var reels = [].slice.call(machine.querySelectorAll('.reel')), lever = machine.querySelector('.machine__pull');
    var lost = machine.classList.contains('machine--lost'), lostBox = machine.closest('.lost'), lostSay = lostBox && lostBox.querySelector('[data-lost-say]'), lostLine = lostSay && lostSay.textContent;
    var rows = +machine.dataset.rows, wordRow = rows === 2 ? 0 : 1, spinning = false, pulls = 0, seen = false, inView = false;
    var WORDS = machine.dataset.words.split('|');
    var names = lost ? '4071348529'.split('').map(function (w) { return { word: w }; }) : reels.reduce(function (all, r) { return all.concat([].slice.call(r.querySelectorAll('img'))); }, []).map(function (i) { return { src: i.getAttribute('src'), alt: i.alt, k: i.style.getPropertyValue('--k'), pin: false }; });
    var slots = reels.length * rows;
    /* more names than windows: a random set of them fills the windows each deal */
    function fit(a, keep) { if (a.length <= slots) return a; var pinned = a.filter(function (n) { return n.pin; }), rest = shuffled(a.filter(function (n) { return !n.pin; })); var pick12 = pinned.concat(rest).slice(0, slots); return keep ? pick12 : shuffled(pick12); }
    function pick() { return names[Math.floor(Math.random() * names.length)]; }
    function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function deal(byHand, won) {
      if (lost) return reels.reduce(function (d, r, i) { return d.concat([pick(), { word: won ? '7' : WORDS[i] }, pick()]); }, []);
      var landing = fit(names, !(byHand || seen));
      return won ? landing.map(function (n, i) { return i % rows === wordRow ? { word: WORDS[(i - wordRow) / rows] } : n; }) : landing;
    }
    function cell(n, spare) {
      var c = document.createElement('div'); c.className = 'cell';
      if (n.word) { var b = document.createElement('b'); b.textContent = n.word; c.appendChild(b); return c; }
      var i = new Image(); i.src = n.src; i.alt = spare ? '' : n.alt; i.draggable = false; i.style.setProperty('--k', n.k); c.appendChild(i); return c;
    }
    function lay(strip, list) { strip.textContent = ''; list.forEach(function (n) { strip.appendChild(cell(n)); }); }
    function setP(p) { machine.style.setProperty('--p', p.toFixed(3)); machine.style.setProperty('--b', Math.sin(Math.PI * clamp(p, 0, 1)).toFixed(3)); }
    var leverAt = 0, leverRun = 0;
    function moveLever(to, ms, out, done) {
      var from = leverAt, t0 = performance.now(), run = ++leverRun;
      (function step(now) {
        if (run !== leverRun) return;
        var t = clamp((now - t0) / ms, 0, 1);
        leverAt = from + (to - from) * out(t); setP(leverAt);
        if (t < 1) requestAnimationFrame(step); else if (done) done();
      })(t0);
    }
    var inn = function (t) { return t * t; }, recoil = function (t) { return 1 - Math.pow(1 - t, 3) * Math.cos(t * 7); };
    function paid() {
      machine.classList.add('won'); setTimeout(function () { machine.classList.remove('won'); }, 2100);
      if (lostBox) { lostBox.classList.add('won'); lostSay.textContent = 'Jackpot. You win the home page.'; }
    }
    function spin(landing, won) {
      spinning = true; machine.classList.add('running');
      if (lostBox) { lostBox.classList.remove('won'); lostSay.textContent = lostLine; }
      var left = reels.length;
      reels.forEach(function (reel, i) {
        var strip = reel.querySelector('.reel__strip'), now = [].slice.call(strip.children), isLast = i === reels.length - 1, step = reels.length > 3 ? 0.55 : 1, spare = Math.round(8 + i * 5 * step) + (won && isLast ? 6 : 0);
        var top = document.createDocumentFragment();
        landing.slice(i * rows, i * rows + rows).forEach(function (n) { top.appendChild(cell(n)); });
        for (var k = 0; k < spare; k++) top.appendChild(cell(pick(), true));
        strip.insertBefore(top, strip.firstChild);
        var total = rows + spare + now.length, one = 100 / total, from = -(total - rows) * one, ms = 1050 + i * 420 * step + (won && isLast ? 620 : 0);
        reel.classList.add('fast');
        setTimeout(function () { reel.classList.remove('fast'); }, ms * 0.74);
        var a = strip.animate([
          { transform: 'translateY(' + from + '%)', easing: 'cubic-bezier(.4,0,.8,.6)' },
          { transform: 'translateY(' + (from - one * 0.22) + '%)', offset: 0.09, easing: 'cubic-bezier(.3,.62,.3,1)' },
          { transform: 'translateY(' + (one * 0.11) + '%)', offset: 0.93, easing: 'ease-out' },
          { transform: 'translateY(0%)' }
        ], { duration: ms, fill: 'none' });
        a.onfinish = function () {
          while (strip.children.length > rows) strip.removeChild(strip.lastChild);
          
          machine.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(2px)' }, { transform: 'translateY(0)' }], { duration: 120, easing: 'ease-out' });
          if (--left === 0) { spinning = false; machine.classList.remove('running'); if (won) paid(); }
        };
      });
    }
    function pull(byHand) {
      if (spinning) return;
      if (byHand) pulls++;
      var won = lost && byHand && pulls % 3 === 0, landing = deal(byHand, won);
      seen = true;
      if (calm) {
        reels.forEach(function (r, i) { lay(r.querySelector('.reel__strip'), landing.slice(i * rows, i * rows + rows)); });
        if (lostBox) { lostBox.classList.toggle('won', won); lostSay.textContent = won ? 'Jackpot. You win the home page.' : lostLine; }
        return;
      }
      moveLever(1, 150 * (1 - leverAt) + 20, inn, function () {
        spin(landing, won);
        moveLever(0, 620, recoil);
      });
    }
    var start = null;
    lever.addEventListener('pointerdown', function (e) { if (spinning) return; start = { y: e.clientY, h: machine.offsetHeight * 0.42, moved: 0 }; leverRun++; try { lever.setPointerCapture(e.pointerId); } catch (x) {} });
    lever.addEventListener('pointermove', function (e) { if (!start) return; var dy = e.clientY - start.y; start.moved = Math.max(start.moved, Math.abs(dy)); leverAt = clamp(dy / start.h, 0, 1); setP(leverAt); });
    lever.addEventListener('pointerup', function () { if (!start) return; var s = start; start = null; if (s.moved < 8 || leverAt > 0.3) pull(true); else moveLever(0, 380, recoil); });
    lever.addEventListener('pointercancel', function () { start = null; moveLever(0, 300, ease); });
    lever.addEventListener('click', function (e) { if (e.detail === 0) pull(true); });
    if (fine) {
      lever.addEventListener('pointerenter', function () { if (!spinning && !start) moveLever(0.13, 260, ease); });
      lever.addEventListener('pointerleave', function () { if (!spinning && !start) moveLever(0, 320, ease); });
    }
    if (!calm && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        machine.querySelectorAll('img').forEach(function (i) { i.loading = 'eager'; });
      }, { rootMargin: '1200px 0px' }).observe(machine);
      if (!lost) { var order = fit(names); reels.forEach(function (r, i) { lay(r.querySelector('.reel__strip'), order.slice(i * rows, i * rows + rows)); }); }
      new IntersectionObserver(function (es) {
        inView = es[0].isIntersecting;
        if (inView && !seen) afterCurtain(function () { setTimeout(function () { if (inView && !seen) pull(false); }, 260); });
      }, { threshold: 0.55 }).observe(machine);
      /* Until someone pulls it, the lever keeps offering itself */
      setInterval(function () { if (inView && (lost ? !(lostBox.classList.contains('won')) : !pulls) && !spinning && !start && leverAt < 0.01 && seen) moveLever(0.2, 240, ease, function () { moveLever(0, 520, recoil); }); }, 3800);
    }
  });
})();

/* Who shows up. A block opens to show who is in it; the quotes are a deck you swipe; the big numbers count up once. */
(function () {
  var tm = document.querySelector('.tm'); if (!tm) return;
  var tiles = [].slice.call(tm.querySelectorAll('.tm__t'));
  function close() { tm.classList.remove('open'); tiles.forEach(function (t) { t.classList.remove('open'); t.querySelector('.tm__b').setAttribute('aria-expanded', 'false'); }); }
  tiles.forEach(function (t) {
    var b = t.querySelector('.tm__b');
    b.addEventListener('click', function () {
      var was = t.classList.contains('open'); close();
      if (!was) { tm.classList.add('open'); t.classList.add('open'); b.setAttribute('aria-expanded', 'true'); t.querySelector('.tm__in').scrollTop = 0; }
    });
  });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
(function () {
  var sk = document.querySelector('.sk'); if (!sk) return;
  var cards = [].slice.call(sk.querySelectorAll('.sk__card')), n = cards.length, top = 0, drag = null;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function lay() { cards.forEach(function (c, i) { var d = (i - top + n) % n; c.style.setProperty('--d', Math.min(d, 3)); c.style.zIndex = 20 - d; c.style.opacity = d > 3 ? '0' : ''; c.setAttribute('aria-hidden', d ? 'true' : 'false'); }); }
  function fly(c, dir) {
    c.classList.add('fly'); c.style.transform = 'translate(' + dir * 125 + '%,-6%) rotate(' + dir * 16 + 'deg)';
    top = (top + 1) % n; lay();
    setTimeout(function () { c.classList.remove('fly'); c.style.transition = 'none'; c.style.transform = ''; lay(); void c.offsetWidth; c.style.transition = ''; }, calm ? 0 : 430);
  }
  sk.addEventListener('pointerdown', function (e) {
    var c = cards[top]; if (!c.contains(e.target)) return;
    drag = { c: c, x: e.clientX, y: e.clientY, t: performance.now(), dx: 0 }; c.setPointerCapture(e.pointerId); c.style.transition = 'none';
  });
  sk.addEventListener('pointermove', function (e) {
    if (!drag) return; drag.dx = e.clientX - drag.x;
    drag.c.style.transform = 'translate(' + drag.dx + 'px,' + (e.clientY - drag.y) * .2 + 'px) rotate(' + drag.dx / 16 + 'deg)';
  });
  function up() {
    if (!drag) return; var c = drag.c, dt = performance.now() - drag.t, v = drag.dx / Math.max(1, dt);
    c.style.transition = '';
    if (Math.abs(drag.dx) > 90 || Math.abs(v) > .55) fly(c, drag.dx < 0 ? -1 : 1);
    else if (Math.abs(drag.dx) < 6 && dt < 300) fly(c, -1);
    else c.style.transform = '';
    drag = null;
  }
  sk.addEventListener('pointerup', up); sk.addEventListener('pointercancel', up);
  sk.querySelector('.sk__next').addEventListener('click', function () { fly(cards[top], -1); });
  lay();
})();
(function () {
  var els = [].slice.call(document.querySelectorAll('[data-count]'));
  if (!els.length || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    var el = e.target, to = +el.getAttribute('data-count'), dec = +(el.getAttribute('data-dec') || 0), t0 = 0;
    function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 1200); el.textContent = (to * (1 - Math.pow(1 - p, 3))).toFixed(dec); if (p < 1) requestAnimationFrame(step); }
    var wait = performance.now() < 2000 ? 950 : 0;   /* behind the loading screen on a first visit, so wait for it */
    el.textContent = (0).toFixed(dec); setTimeout(function () { requestAnimationFrame(step); }, wait);
    setTimeout(function () { el.textContent = to.toFixed(dec); }, wait + 2400);   /* a browser that stalls frames still ends on the real number */
  }); }, { threshold: .6 });
  els.forEach(function (el) { io.observe(el); });
})();

/* Tap a person, hear them, 28 Dec 2026. Nothing is downloaded until somebody taps. */
(function () {
  var sec = document.querySelector('.wbx'), box = sec && sec.querySelector('.hear'); if (!box) return;
  var DATA = JSON.parse(sec.querySelector('.hear__data').textContent), chips = [].slice.call(sec.querySelectorAll('[data-say]'));
  var v = box.querySelector('video'), who = box.querySelector('.hear__who'), line = box.querySelector('.hear__line'), play = box.querySelector('.hear__play'), at = -1;
  var small = matchMedia('(max-width:899px)'), home = box.parentNode;
  function words() {
    var L = DATA[chips[at].dataset.say], t = v.currentTime, s = L[0][1];
    for (var i = 0; i < L.length; i++) if (t >= L[i][0]) s = L[i][1];
    if (line.textContent !== s) line.textContent = s;
  }
  function state() { box.classList.toggle('paused', v.paused); play.setAttribute('aria-label', v.paused ? 'Play' : 'Pause'); }
  function go() { var p = v.play(); if (p && p.catch) p.catch(state); }
  function open(i) {
    if (!sec.classList.contains('talking')) sec.style.minHeight = sec.offsetHeight + 'px';
    (small.matches ? document.body : home).appendChild(box);   /* on phones it covers the bottom bar */
      /* the page below must not jump */
    at = (i + chips.length) % chips.length;
    chips.forEach(function (c, k) { c.setAttribute('aria-pressed', k === at ? 'true' : 'false'); });
    var id = chips[at].dataset.say; sec.classList.add('talking'); box.hidden = false; who.textContent = chips[at].textContent;
    v.poster = '/img/say/' + id + '.webp'; v.src = '/img/say/' + id + '.mp4'; words(); go();
    if (small.matches) { document.documentElement.style.overflow = 'hidden'; box.querySelector('.hear__next').focus({ preventScroll: true }); }
    else box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function shut() {
    if (box.hidden) return; v.pause(); v.removeAttribute('src'); v.load(); box.hidden = true; sec.classList.remove('talking'); document.documentElement.style.overflow = '';
    chips[at].setAttribute('aria-pressed', 'false'); chips[at].focus({ preventScroll: true });
  }
  chips.forEach(function (c, i) { c.addEventListener('click', function () { if (i === at && !box.hidden) shut(); else open(i); }); });
  play.addEventListener('click', function () { if (v.paused) go(); else v.pause(); });
  ['play', 'pause', 'ended'].forEach(function (e) { v.addEventListener(e, state); });
  v.addEventListener('timeupdate', words);
  box.querySelector('.hear__next').addEventListener('click', function () { open(at + 1); });
  box.querySelector('.hear__shut').addEventListener('click', shut);
  addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { if (!es[0].isIntersecting && !box.hidden && !small.matches) v.pause(); }).observe(sec);
})();

/* A film that fills the screen, 30 Dec 2026. It downloads when it is one screen away, plays only while it is on screen, and is silent
   until somebody taps. Reduced motion and data saver keep the still, and a tap plays it. */
(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData), upright = matchMedia('(max-aspect-ratio:1/1)');
  [].slice.call(document.querySelectorAll('.film')).forEach(function (f) {
    var v = f.querySelector('video'), b = f.querySelector('.film__tap'), word = b.querySelector('.film__word'), rest = calm, here = false;
    v.muted = true;
    function load() { var s = '/img/film/' + f.dataset.film + (upright.matches ? '-t' : '-w') + '.mp4'; if (v.getAttribute('src') !== s) { f.classList.remove('rolling'); v.src = s; } }
    function go() { load(); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    function label() {
      f.classList.toggle('stopped', rest); f.classList.toggle('loud', !v.muted);
      if (word) { word.textContent = v.muted ? 'Play with sound' : 'Turn the sound off'; b.setAttribute('aria-pressed', v.muted ? 'false' : 'true'); }
      else b.setAttribute('aria-label', rest ? 'Play the film' : 'Pause the film');
    }
    function hush() { v.muted = true; if (word) rest = calm; label(); }
    b.addEventListener('click', function () {
      if (word) { if (v.muted) { load(); v.muted = false; v.currentTime = 0; rest = false; go(); } else { hush(); if (rest) v.pause(); } }
      else { rest = !rest; if (rest) v.pause(); else go(); }
      label();
    });
    v.addEventListener('playing', function () { f.classList.add('rolling'); });
    var subs = f.querySelector('.subs'), cues = subs ? JSON.parse(subs.dataset.cues) : [];   /* [from, to, words] */
    function read() {
      var s = v.currentTime, c = v.muted ? null : cues.find(function (c) { return s >= c[0] && s < c[1]; }), w = c ? c[2] : '';
      if (subs.textContent !== w) subs.textContent = w;
      if (!v.paused && !v.muted) requestAnimationFrame(read);
    }
    if (subs) { v.addEventListener('playing', read); v.addEventListener('volumechange', read); v.addEventListener('seeked', read); }
    document.addEventListener('play', function (e) { if (e.target !== v && !v.muted) { hush(); v.pause(); } }, true);   /* one voice at a time */
    upright.addEventListener('change', function () { if (v.getAttribute('src')) { load(); if (here && !rest) go(); } });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { if (es[0].isIntersecting && !rest) { v.preload = 'auto'; load(); } }, { rootMargin: '100% 0px' }).observe(f);
      new IntersectionObserver(function (es) {
        here = es[0].isIntersecting && es[0].intersectionRatio >= .3;
        if (here) { if (!rest) go(); } else { v.pause(); if (!v.muted) hush(); }
      }, { threshold: [0, .3] }).observe(f);
    }
    /* the floating logo reads the part of the picture it sits on, so it never goes white on a bright window */
    var flo = document.querySelector('.flogo'), pad = document.createElement('canvas'), ink = pad.getContext('2d', { willReadFrequently: true }), still = f.querySelector('img');
    pad.width = pad.height = 8;
    function tone() {
      var pic = f.classList.contains('rolling') ? v : still, w = pic.videoWidth || pic.naturalWidth, h = pic.videoHeight || pic.naturalHeight; if (!flo || !ink || !w) return;
      var r = flo.getBoundingClientRect(), b = f.getBoundingClientRect(); if (r.bottom < b.top || r.top > b.bottom) return;
      var k = Math.max(b.width / w, b.height / h), x = (r.left - b.left - (b.width - w * k) / 2) / k, y = (Math.max(r.top, b.top) - b.top - (b.height - h * k) / 2) / k, s = 0;
      ink.drawImage(pic, x, y, r.width / k, r.height / k, 0, 0, 8, 8);
      var d = ink.getImageData(0, 0, 8, 8).data; for (var i = 0; i < d.length; i += 4) s += .2126 * Math.pow(d[i] / 255, 2.2) + .7152 * Math.pow(d[i + 1] / 255, 2.2) + .0722 * Math.pow(d[i + 2] / 255, 2.2);
      s /= 64; if (f.classList.contains('film--say') && v.muted) s *= .17; var was = f.dataset.tone; f.dataset.tone = s > (was === 'light' ? .3 : .4) ? 'light' : 'dark';
      if (f.dataset.tone !== was) { var o = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).some(function (e) { return e === f; }); if (o) flo.dataset.tone = f.dataset.tone; }
    }
    v.addEventListener('timeupdate', tone); addEventListener('scroll', tone, { passive: true });
    label();
  });
})();

/* The huge pink moon, 30 Dec 2026 (first made 24 Dec). One photograph per position of the sun; two neighbours are blended, so the light
   moves smoothly. The sun follows the cursor across a whole lunar cycle, or the scroll on a phone. The moon always starts below the words. */
[].slice.call(document.querySelectorAll('.moon')).forEach(function (box) {
  var stage = box.parentNode, part = box.closest('section'), words = stage.querySelector(box.dataset.moon), cv = box.querySelector('canvas'), g = cv.getContext('2d'), tall = matchMedia('(max-aspect-ratio:1/1)');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData);
  var A0 = 104, STEP = 6, REST = 6, N = 31, dir = '', im = [], got = 0, cur = 0, aim = 0, moved = false, on = false, last = 0, drawn = -1, p = 0, H = 0;
  function size() {
    var t = tall.matches, d = t ? 'p' : 'd', w = t ? 900 : 1920, h = t ? 1600 : 1200, top = t ? .557 : .532, W = stage.clientWidth; H = stage.clientHeight;
    var a = stage.getBoundingClientRect(), b = words.getBoundingClientRect(), k = Math.max(W / w, H * .5 / (h * (1 - top))), y = Math.max(H - h * k, b.bottom - a.top + (t ? 14 : 22) - top * h * k);
    box.style.width = w * k + 'px'; box.style.height = h * k + 'px'; box.style.marginLeft = -w * k / 2 + 'px'; box.style.top = y + 'px';
    if (d !== dir) { dir = d; N = t ? 21 : 31; im = []; got = 0; cv.width = w; cv.height = h; drawn = -1; if (near) load(d); }
  }
  var near = false;
  function put(i, src, d) { return new Promise(function (r) { var m = new Image(); m.onload = function () { if (dir === d) im[i] = m; r(); }; m.onerror = r; m.src = src; }); }
  function load(d) {
    var first = []; if (still) { put(REST, '/img/moon/' + d + (A0 + REST * STEP) + '.webp', d).then(function () { paint(REST); }); return; }
    for (var i = 0; i <= REST; i++) first.push(put(i, '/img/moon/' + d + (A0 + i * STEP) + '.webp', d));
    Promise.all(first).then(function () { return fetch('/img/moon/' + d + '.json').then(function (r) { return r.json(); }); }).then(function (rest) {
      return rest.reduce(function (q, x) { return q.then(function () { if (dir === d) return put(x[0], 'data:image/webp;base64,' + x[1], d); }); }, Promise.resolve());
    }).catch(function () {});
  }
  function paint(v) {
    var a = Math.floor(v), b = Math.min(N - 1, a + 1), f = v - a; if (!im[a]) return false;
    g.globalAlpha = 1; g.drawImage(im[a], 0, 0, cv.width, cv.height); if (f > .004 && im[b]) { g.globalAlpha = f; g.drawImage(im[b], 0, 0, cv.width, cv.height); }
    var noon = Math.max(0, 1 - Math.abs(v - 15) / 9) * .42;   /* front light turns the pink pale; put the pink back */
    if (noon) { g.globalAlpha = noon; g.globalCompositeOperation = 'multiply'; g.fillStyle = '#f0459a'; g.fillRect(0, cv.height * .5, cv.width, cv.height * .5); g.globalAlpha = 1; g.globalCompositeOperation = 'lighten'; g.fillStyle = '#100d09'; g.fillRect(0, cv.height * .5, cv.width, cv.height * .5); g.globalCompositeOperation = 'source-over'; }
    g.globalAlpha = 1; return true;
  }
  function tick(n) {
    if (!on) { last = 0; return; } var dt = last ? Math.min(50, n - last) : 16; last = n;
    while (im[got]) got++;
    var want = moved ? aim : 2 + p * (tall.matches ? 12 : 9) + Math.sin(n / 4200) * .8; want = Math.max(0, Math.min(N - 1, want));
    cur = Math.max(0, Math.min(cur + (want - cur) * (1 - Math.exp(-dt / 300)), got - 1));
    if (Math.abs(cur - drawn) > .003 && paint(cur)) drawn = cur;
    requestAnimationFrame(tick);
  }
  function scroll() { var r = part.getBoundingClientRect(), run = r.height - H; p = run > 10 ? Math.max(0, Math.min(1, -r.top / run)) : Math.max(0, Math.min(1, .5 - r.top / innerHeight)); if (!still) box.style.transform = 'translateY(' + ((1 - Math.min(1, p * 1.5)) * 9).toFixed(2) + '%)'; }
  stage.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; moved = true; var u = e.clientX / innerWidth * 2 - 1; aim = 15 + 15 * Math.sign(u) * Math.pow(Math.abs(u), .7); });
  addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', function () { size(); scroll(); }); if (document.fonts) document.fonts.ready.then(size);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { o.disconnect(); near = true; load(dir); } }, { rootMargin: '150% 0px' }).observe(part);
    new IntersectionObserver(function (es) { var was = on; on = es[0].isIntersecting && !still; if (on && !was) requestAnimationFrame(tick); }).observe(part);
  } else { near = true; on = !still; }
  size(); scroll(); if (on) requestAnimationFrame(tick);
});

/* Venture Catalyst, 30 Dec 2026: a tiny rocket, built like a time-lapse. One piece settles into place each week for eight weeks, then it
   lifts off, leans over like the rocket emoji and leaves through the open sky to the right of the words. On a phone it shrinks into the distance before it reaches them. Tap to add a piece.
   Reduced motion keeps the still of the finished rocket. */
[].slice.call(document.querySelectorAll('.launch')).forEach(function (box) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  var AT = {"1":[-0.0773,0.7768,0.1545,0.0858],"2":[-0.1545,0.6309,0.309,0.1588],"3":[-0.1867,0.4957,0.3712,0.1416],"4":[-0.2961,0.5279,0.5923,0.4721],"5":[-0.1953,0.3476,0.3906,0.1545],"6":[-0.1824,0.1588,0.3648,0.1953],"7":[-0.1116,0.2232,0.2232,0.221],"8":[-0.1288,0.0,0.2575,0.1652]}, WEEK = 1.3, still = box.querySelector('img');   /* each piece: left of centre, top, width, height, in rocket heights */
  var card = box.closest('.xcard,.lead'), word = box.querySelector('.launch__week'), cv = document.createElement('canvas'), g = cv.getContext('2d'), narrow = matchMedia('(max-width:820px)');
  var im = {}, ready = false, here = false, going = false, last = 0, R = 0, W = 0, base = 0, D = 1, state = 'build', week = 0, t = 0, puffs = [], owed = 0;
  box.insertBefore(cv, still.nextSibling);
  function size() {
    var b = box.getBoundingClientRect(), s = still.getBoundingClientRect(), top = narrow.matches ? b.top : card.getBoundingClientRect().top;
    R = s.height; W = 2 * (card.getBoundingClientRect().right - s.left - s.width / 2); base = s.bottom - top; D = Math.min(3, devicePixelRatio || 1); cv.width = W * D; cv.height = (base + 4) * D;
    cv.style.cssText = 'width:' + W + 'px;height:' + (base + 4) + 'px;left:' + (s.left + s.width / 2 - b.left - W / 2) + 'px;top:' + (top - b.top) + 'px'; if (ready && !going) draw();
  }
  function say() { var s = state === 'build' ? (week ? 'Week ' + week : 'Day one') : state === 'hold' ? 'Week 8' : state === 'gone' ? '' : 'Launch'; if (word.textContent !== s) word.textContent = s; }
  function piece(n, dy) { var p = AT[n]; g.drawImage(im[n], p[0] * R, (p[1] - 1 + dy) * R, p[2] * R, p[3] * R); }
  function path(s) { var x = 0, y = 0, a = 0, n = 48, d = s / n; for (var i = 0; i < n; i++) { var u = Math.max(0, Math.min(1, ((i + .5) * d - R * .35) / (R * 1.5))); a = .73 * u * u * (3 - 2 * u); x += Math.sin(a) * d; y += Math.cos(a) * d; } return { x: x, y: y, a: a }; }   /* straight up, then leaning to 42 degrees */
  function draw() {
    g.setTransform(D, 0, 0, D, W / 2 * D, base * D); g.clearRect(-W / 2, -base, W, base + 4);
    puffs.forEach(function (q) { var u = q.age / q.life; g.globalAlpha = .9 * (1 - u) * Math.min(1, q.age / .1) * Math.max(0, Math.min(1, (q.y + base) / (R * .4))); g.drawImage(im['puff' + q.k], q.x - q.r, q.y - q.r, q.r * 2, q.r * 2); }); g.globalAlpha = 1;
    g.fillStyle = 'rgba(253,248,240,.6)'; g.fillRect(-R * .62, 0, R * 1.24, 1.5);
    if (state === 'gone') return;
    var fly = state === 'fly', far = narrow.matches ? base - R * .3 : Math.min(base / .74, W / 2 / .66) + R * 1.6, s = fly ? far * Math.pow(t / 3.6, 2) : 0, p = path(s), k = narrow.matches && fly ? Math.max(0, 1 - s / far) : 1;
    g.save(); g.translate(p.x + (state === 'fire' ? (Math.random() - .5) * R * .012 : 0), -p.y - R * .5 * k); g.rotate(p.a); g.scale(k, k); g.translate(0, R * .5);
    if (fly || state === 'fire') { var L = R * (fly ? .5 : .24 * Math.min(1, t * 2)) * (1 + .12 * Math.sin(t * 60)); [['#ff8a1f', .085, 1], ['#f6cb0e', .06, .72], ['#fdf8f0', .03, .4]].forEach(function (f) { var y = -R * .145, w = f[1] * R; g.fillStyle = f[0]; g.beginPath(); g.moveTo(-w * .7, y); g.bezierCurveTo(-w * 1.5, y + L * f[2] * .45, -w * .4, y + L * f[2] * .75, 0, y + L * f[2]); g.bezierCurveTo(w * .4, y + L * f[2] * .75, w * 1.5, y + L * f[2] * .45, w * .7, y); g.fill(); }); }
    for (var n = 1; n <= week; n++) piece(n, 0);
    if (state === 'build' && week < 8 && t > 0) { var u = Math.min(1, t / (WEEK * .5)), e = 1 - Math.pow(1 - u, 3); g.globalAlpha = Math.min(1, u * 2.2); piece(week + 1, -.13 * (1 - e)); }
    g.restore();
    if (fly) { box.at = p; box.k = k; }
  }
  function step(now) {
    if (!here) { going = false; last = 0; return; } var dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now; t += dt;
    if (state === 'build') { if (t >= WEEK) { t = 0; week++; if (week === 8) state = 'hold'; say(); } }
    else if (state === 'hold') { if (t > 1.1) { state = 'fire'; t = 0; say(); } }
    else if (state === 'fire') { owed += dt * 12; if (t > 1.1) { state = 'fly'; t = 0; box.at = { x: 0, y: 0, a: 0 }; box.k = 1; } }
    else if (state === 'fly') { owed += dt * 15; if (t > 3.6) { state = 'gone'; t = 0; say(); } }
    else if (t > 2.2) { state = 'build'; week = 0; t = -.8; say(); }
    while (owed > 1) { owed--; var fly = state === 'fly', k = fly ? box.k : 1, q = fly ? box.at : { x: 0, y: 0, a: 0 }, tail = R * (fly ? .75 : .46) * k, side = Math.random() < .5 ? -1 : 1; if (puffs.length < 60) puffs.push({ x: q.x - Math.sin(q.a) * tail + (Math.random() - .5) * R * .06, y: -q.y - R * .5 * k + Math.cos(q.a) * tail, vx: fly && q.y > R * .5 ? (Math.random() - .5) * R * .08 : side * R * (.15 + Math.random() * .4), r: R * .05 * Math.max(.25, k), grow: R * .05 * k, life: 1.2 + Math.random() * .8, age: 0, k: Math.random() * 3 | 0 }); }
    puffs = puffs.filter(function (q) { q.age += dt; q.x += q.vx * dt; q.vx *= Math.exp(-dt * 1.4); q.r += q.grow * dt; if (q.y > -q.r * .7) q.y = -q.r * .7; return q.age < q.life; });
    draw(); requestAnimationFrame(step);
  }
  function run() { if (here && ready && !going) { going = true; last = 0; requestAnimationFrame(step); } }
  box.querySelector('.launch__tap').addEventListener('click', function () { if (state === 'build' || state === 'hold') t = 99; });
  function load() { var k = Object.keys(AT).concat('puff0', 'puff1', 'puff2'), left = k.length; k.forEach(function (n) { var m = new Image(); m.onload = function () { im[n] = m; if (!--left) { ready = true; box.classList.add('ready'); size(); say(); run(); } }; m.src = '/img/launch/' + n + '.webp'; }); }
  new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '100% 0px' }).observe(box);
  new IntersectionObserver(function (es) { here = es[0].intersectionRatio >= .5; run(); }, { threshold: [0, .5] }).observe(box);
  still.addEventListener('load', size); addEventListener('resize', size);
});
