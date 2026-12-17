// Four transparent sheets, each with nine orthographic renders of the mechanism.
(() => {
  'use strict';
  const model = document.querySelector('.machine');
  const poster = model.querySelector('.assembled');
  const deck = document.querySelector('.bench');
  const toggle = deck.querySelector('button');
  const caption = toggle.querySelector('span');
  const range = deck.querySelector('input');
  const canvas = model.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const limit = Number(range.max);
  const small = matchMedia('(max-width: 960px)').matches || navigator.connection?.saveData;
  if (small) { canvas.width = 512; canvas.height = 480; }
  const {width, height} = canvas;
  let sheets, job, loading = false, inView = false, value = 0;

  function draw(next) {
    value = Math.round(next);
    const pct = Math.round(100 * value / limit);
    range.value = String(value);
    range.style.setProperty('--extent', pct + '%');
    range.setAttribute('aria-valuetext', pct + '%');
    caption.textContent = value > limit / 2 ? '組み立てる' : 'Vを分解';
    canvas.hidden = !value;
    poster.style.opacity = value ? 0 : 1;
    if (!value) return;
    const source = sheets[Math.floor(value / 9)];
    const left = (value % 3) * width;
    const top = Math.floor((value % 9) / 3) * height;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(source, left, top, width, height, 0, 0, width, height);
  }

  function stop() {
    if (job) cancelAnimationFrame(job);
    job = 0;
  }
  function move(end, demo = false) {
    stop();
    if (reduce.matches) return draw(end);
    const from = value;
    const start = performance.now();
    const duration = Math.max(200, Math.abs(end - from) * 30);
    function tick(time) {
      const elapsed = Math.max(0, time - start);
      const t = Math.min(1, elapsed / duration);
      const next = from + (end - from) * (.5 - .5 * Math.cos(Math.PI * t));
      if (value !== Math.round(next)) draw(next);
      if (t < 1 || (demo && elapsed < duration + 540)) {
        job = requestAnimationFrame(tick);
      } else if (demo) {
        move(0);
      } else {
        job = 0;
      }
    }
    job = requestAnimationFrame(tick);
  }

  toggle.addEventListener('click', () => move(value > limit / 2 ? 0 : limit));
  range.addEventListener('pointerdown', stop);
  range.addEventListener('input', () => {
    stop();
    draw(range.valueAsNumber);
  });

  async function sync() {
    if (!inView || document.hidden) {
      if (job) { stop(); draw(0); }
      return;
    }
    if (loading || sheets) return;
    loading = true;
    const start = performance.now();
    try {
      await poster.decode();
      const sources = Array.from({length:4}, (_, i) => {
        const img = new Image();
        img.fetchPriority = 'low';
        img.src = poster.src.replace('vf01.webp', (small ? 'vf01-sm-' : 'vf01-') + i + '.webp');
        return img;
      });
      await Promise.all(sources.map(img => img.decode()));
      sheets = sources;
      deck.hidden = false;
      draw(0);
      // Avoid a late surprise for slow connections, reduced motion or data saver.
      if (!reduce.matches && !navigator.connection?.saveData && inView &&
          !document.hidden && performance.now() - start < 2200) move(limit, true);
    } catch {
      // Keep the high-resolution still if any image is unavailable.
      deck.hidden = true;
    }
  }

  reduce.addEventListener('change', () => {
    if (job) { stop(); draw(0); }
  });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .14;
      sync();
    }, {threshold: .14}).observe(model);
  } else {
    inView = true;
    sync();
  }
})();
