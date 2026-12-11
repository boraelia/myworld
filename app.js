/* ------------------------------------------------------------------
   halflight — clock, quotations, drifting background
   Vanilla JS, no dependencies. Edit the blocks below to make it yours.
------------------------------------------------------------------- */
(() => {
  'use strict';

  /* ---------------- configuration ---------------- */

  const CONFIG = {
    hour12: false,          // set true for am/pm
    quoteEvery: 15000,      // ms between quotations
    pauseQuotesOnHover: true,
    background: 'background.jpg',
  };

  const QUOTES = [
    { text: 'We are all just walking each other home.', author: 'Ram Dass' },
    { text: 'You are the sky. Everything else is just the weather.', author: 'Pema Chödrön' },
    { text: 'Attention is the rarest and purest form of generosity.', author: 'Simone Weil' },
    { text: 'There is a crack in everything. That’s how the light gets in.', author: 'Leonard Cohen' },
    { text: 'We don’t see things as they are, we see them as we are.', author: 'Anaïs Nin' },
    { text: 'The world is full of magic things, patiently waiting for our senses to grow sharper.', author: 'W. B. Yeats' },
    { text: 'How we spend our days is, of course, how we spend our lives.', author: 'Annie Dillard' },
    { text: 'In the middle of winter, I at last discovered that there was in me an invincible summer.', author: 'Albert Camus' },
    { text: 'Let everything happen to you: beauty and terror. Just keep going. No feeling is final.', author: 'Rainer Maria Rilke' },
    { text: 'Tell me, what is it you plan to do with your one wild and precious life?', author: 'Mary Oliver' },
    { text: 'The cosmos is within us. We are made of star-stuff.', author: 'Carl Sagan' },
    { text: 'Not all those who wander are lost.', author: 'J. R. R. Tolkien' },
    { text: 'And you? When will you begin that long journey into yourself?', author: 'Rumi' },
  ];

  const TAU = Math.PI * 2;

  /* ---------------- helpers ---------------- */

  const $ = (id) => document.getElementById(id);
  const pad = (n) => String(n).padStart(2, '0');
  const lerp = (a, b, t) => a + (b - a) * t;
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------------- clock ---------------- */

  const clockEl = $('clock');
  const hoursEl = $('hours');
  const minutesEl = $('minutes');
  const secondsEl = $('seconds');
  const periodEl = $('period');
  const minuteFill = $('minuteFill');
  const dateEl = $('date');
  const metaEl = $('meta');

  const dateFmt = new Intl.DateTimeFormat(undefined, {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
  const spokenFmt = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric', minute: '2-digit', hour12: CONFIG.hour12,
  });

  let lastMinuteKey = '';

  function updateClock() {
    const now = new Date();
    let h = now.getHours();
    const m = now.getMinutes();
    const s = now.getSeconds();

    if (CONFIG.hour12) {
      periodEl.hidden = false;
      periodEl.textContent = h < 12 ? 'am' : 'pm';
      h = h % 12 || 12;
    }

    hoursEl.textContent = pad(h);
    minutesEl.textContent = pad(m);
    secondsEl.textContent = pad(s);
    minuteFill.style.transform = `scaleX(${(s + now.getMilliseconds() / 1000) / 60})`;

    const key = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}-${h}-${m}`;
    if (key !== lastMinuteKey) {
      lastMinuteKey = key;
      dateEl.textContent = dateFmt.format(now);
      clockEl.setAttribute('aria-label', spokenFmt.format(now));
    }
  }

  function setMeta() {
    let offset = 'GMT';
    try {
      offset = new Intl.DateTimeFormat(undefined, { timeZoneName: 'shortOffset' })
        .formatToParts(new Date())
        .find((p) => p.type === 'timeZoneName')?.value || 'GMT';
    } catch (err) { /* older browsers */ }
    metaEl.textContent = offset.replace(/^GMT/, 'GMT ').trim();
    metaEl.title = 'Your time zone offset';
  }

  /* ---------------- quotations ---------------- */

  const quoteText = $('quoteText');
  const quoteAuthor = $('quoteAuthor');
  const quoteWrap = $('quoteWrap');
  const quoteZone = $('quoteZone');
  const nextBtn = $('nextQuote');

  let quoteIndex = Math.floor(Math.random() * QUOTES.length);
  let quoteTimer = 0;
  let swapTimer = 0;
  let quotePaused = false;

  function paintQuote(i) {
    quoteText.textContent = `“${QUOTES[i].text}”`;
    quoteAuthor.textContent = QUOTES[i].author;
  }

  function advanceQuote() {
    quoteIndex = (quoteIndex + 1) % QUOTES.length;

    if (motionQuery.matches) {
      paintQuote(quoteIndex);
      return;
    }

    window.clearTimeout(swapTimer);
    quoteWrap.classList.add('is-swapping');
    swapTimer = window.setTimeout(() => {
      paintQuote(quoteIndex);
      // commit the faded-out state, then fade the new quote back in
      void quoteWrap.offsetWidth;
      quoteWrap.classList.remove('is-swapping');
    }, 470);
  }

  function scheduleQuote() {
    window.clearInterval(quoteTimer);
    if (quotePaused) return;
    quoteTimer = window.setInterval(advanceQuote, CONFIG.quoteEvery);
  }

  nextBtn.addEventListener('click', () => {
    advanceQuote();
    scheduleQuote();
  });

  if (CONFIG.pauseQuotesOnHover) {
    quoteZone.addEventListener('pointerenter', () => {
      quotePaused = true;
      window.clearInterval(quoteTimer);
    });
    quoteZone.addEventListener('pointerleave', () => {
      quotePaused = false;
      scheduleQuote();
    });
    quoteZone.addEventListener('focusin', () => {
      quotePaused = true;
      window.clearInterval(quoteTimer);
    });
    quoteZone.addEventListener('focusout', () => {
      quotePaused = false;
      scheduleQuote();
    });
  }

  /* ---------------- drifting background ---------------- */

  const canvas = $('atmosphere');
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.imageSmoothingQuality = 'high';

  const image = new Image();
  const view = {
    pointer: { x: 0, y: 0, tx: 0, ty: 0 },
    dust: [],
  };

  let imageReady = false;
  let reveal = 0;
  let w = 0;
  let h = 0;
  let scale = 1;

  for (let i = 0; i < 64; i++) {
    view.dust.push({
      x: Math.random(),
      y: Math.random(),
      r: 0.35 + Math.random() * 1.1,
      a: 0.04 + Math.random() * 0.18,
      speed: 0.004 + Math.random() * 0.012,
      phase: Math.random() * TAU,
    });
  }

  image.addEventListener('load', () => {
    imageReady = true;
    if (motionQuery.matches) {
      reveal = 1;
      render(6);
    }
  });
  image.src = CONFIG.background;

  function resize() {
    const cssW = window.innerWidth;
    const cssH = window.innerHeight;
    const maxPixels = 2400000;
    let s = Math.min(window.devicePixelRatio || 1, 1.5);
    const total = cssW * cssH * s * s;
    if (total > maxPixels) s *= Math.sqrt(maxPixels / total);
    scale = s;
    w = Math.max(1, Math.round(cssW * s));
    h = Math.max(1, Math.round(cssH * s));
    canvas.width = w;
    canvas.height = h;
    if (motionQuery.matches) render(6);
  }

  function update(dt) {
    const ease = 1 - Math.exp(-dt * 2);
    view.pointer.x = lerp(view.pointer.x, view.pointer.tx, ease);
    view.pointer.y = lerp(view.pointer.y, view.pointer.ty, ease);

    if (imageReady) reveal = Math.min(1, reveal + dt * 0.9);
  }

  function render(time) {
    if (!w || !h) return;

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#080a0e';
    ctx.fillRect(0, 0, w, h);

    if (imageReady) {
      const iw = image.naturalWidth;
      const ih = image.naturalHeight;
      const cover = Math.max(w / iw, h / ih);
      const zoom = 1.055 + Math.sin(time * 0.025) * 0.022;
      const dw = iw * cover * zoom;
      const dh = ih * cover * zoom;
      const portrait = h > w * 1.05;
      const focusX = portrait ? 0.68 : 0.5;
      const focusY = 0.5;
      const panX = Math.sin(time * 0.02) * 0.012 + view.pointer.x * 0.012;
      const panY = Math.cos(time * 0.016) * 0.012 + view.pointer.y * 0.012;
      const dx = Math.min(0, Math.max(w - dw, w / 2 - dw * focusX + panX * w));
      const dy = Math.min(0, Math.max(h - dh, h / 2 - dh * focusY + panY * h));

      ctx.globalAlpha = reveal;
      ctx.drawImage(image, dx, dy, dw, dh);
      ctx.globalAlpha = 1;
    }

    const scrim = ctx.createRadialGradient(
      w * 0.5, h * 0.46, Math.min(w, h) * 0.08,
      w * 0.5, h * 0.46, Math.max(w, h) * 0.8
    );
    scrim.addColorStop(0, 'rgba(5, 8, 12, 0.46)');
    scrim.addColorStop(0.5, 'rgba(5, 8, 12, 0.23)');
    scrim.addColorStop(1, 'rgba(5, 8, 12, 0)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(6, 9, 14, 0.16)';
    ctx.fillRect(0, 0, w, h);

    ctx.globalCompositeOperation = 'lighter';
    for (const d of view.dust) {
      const y = ((d.y - time * d.speed) % 1 + 1) % 1;
      const x = ((d.x + Math.sin(time * 0.05 + d.phase) * 0.008) % 1 + 1) % 1;
      ctx.beginPath();
      ctx.arc(x * w, y * h, Math.max(0.4, d.r * scale), 0, TAU);
      ctx.fillStyle = `rgba(255, 248, 235, ${d.a})`;
      ctx.fill();
    }
  }

  let last = 0;
  let elapsed = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    if (!last) last = now;
    const dt = (now - last) / 1000;
    if (dt < 1 / 33) return;
    last = now;
    const step = Math.min(dt, 0.1);
    elapsed += step;
    update(step);
    render(elapsed);
  }

  window.addEventListener('pointermove', (e) => {
    if (motionQuery.matches) return;
    view.pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    view.pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 150);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      window.clearInterval(quoteTimer);
    } else {
      scheduleQuote();
    }
  });

  /* ---------------- boot ---------------- */

  paintQuote(quoteIndex);
  setMeta();
  updateClock();
  window.setInterval(updateClock, 250);

  resize();
  scheduleQuote();

  if (!motionQuery.matches) {
    last = performance.now() - 40;
    requestAnimationFrame(frame);
  } else {
    reveal = imageReady ? 1 : 0;
    render(6);
  }
})();
