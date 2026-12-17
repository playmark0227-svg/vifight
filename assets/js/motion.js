// The HTML contains the complete resting projection, even without scripting.
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.site-header');
  const sculpture = document.querySelector('.sculpture');
  const plates = [...sculpture.querySelectorAll('.plates use')];
  const turn = sculpture.querySelector('.turn');
  const duration = 2700;
  let inFrame = false;
  let autoPlay = true;
  let start;
  let elapsed = 0;
  let frame = null;

  // Each plate is parallel to the XZ plane, with a small twist about Y.
  function project(time, layer) {
    const rad = Math.PI / 180;
    const wave = Math.sin(time * Math.PI * 2);
    const motion = Math.sin(Math.PI * time) ** 2;
    const yaw = (31 - 68 * motion ** 1.1 + 6 * wave) * rad;
    const pitch = (19 - 8 * motion + 7 * wave * motion) * rad;
    const roll = (-11 + 20 * motion) * rad;
    const twist = ((22 - 49 * motion) * (layer - .5)
      + Math.sin(3 * Math.PI * time - 2.6 * layer) * motion * 21) * rad;
    const depth = (186 + 43 * motion) * (layer - .5);
    const scale = 1 / (1 + .1 * motion);
    const { cos, sin } = Math;
    function screen(x, y, z) {
      const across = cos(yaw) * x + sin(yaw) * y;
      const up = sin(pitch) * (cos(yaw) * y - sin(yaw) * x) + cos(pitch) * z;
      return [scale * (cos(roll) * across + sin(roll) * up),
        scale * (sin(roll) * across - cos(roll) * up)];
    }
    const [dx, dy] = screen(0, depth, 0);
    const matrix = [
      ...screen(cos(twist), 0, -sin(twist)),
      ...screen(-sin(twist), 0, -cos(twist)),
      335 + dx, 292 + dy
    ];
    return matrix.map(value => Math.round(value * 10000) / 10000);
  }

  function draw(time) {
    plates.forEach((plate, i) => {
      const matrix = project(time, 1 - i / (plates.length - 1));
      plate.setAttribute('transform', 'matrix(' + matrix.join(' ') + ')');
    });
  }

  function pause(reset = false) {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    sculpture.classList.remove('playing');
    turn.setAttribute('aria-label', reset ? '立体のVを回す' : '回転を再開');
    if (reset) {
      if (elapsed > 0) draw(0);
      elapsed = 0;
      sculpture.classList.remove('turning');
    }
  }

  function tick(now) {
    elapsed = Math.max(0, now - start);
    if (elapsed >= duration) {
      pause(true);
      return;
    }
    draw(elapsed / duration);
    frame = requestAnimationFrame(tick);
  }

  function play() {
    if (reduce.matches || frame !== null) return;
    autoPlay = false;
    start = performance.now() - elapsed;
    sculpture.classList.add('playing', 'turning');
    turn.setAttribute('aria-label', '回転を一時停止');
    frame = requestAnimationFrame(tick);
  }

  function syncMotion() {
    turn.hidden = reduce.matches;
    if (document.hidden || reduce.matches || !inFrame) pause(true);
    else if (autoPlay) play();
  }
  turn.addEventListener('click', () => frame === null ? play() : pause());
  document.addEventListener('visibilitychange', syncMotion);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inFrame = entry.intersectionRatio >= .15;
      syncMotion();
    }, { threshold: .15, rootMargin: '-68px 0px 0px' }).observe(sculpture);

    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in-view');
        reveal.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px 6% 0px' });
    document.querySelectorAll('[data-reveal],.work-item,.service-item,.flow-step').forEach(el => reveal.observe(el));
  }

  let framePending = false;
  function renderProgress() {
    framePending = false;
    const distance = document.documentElement.scrollHeight - innerHeight;
    header.style.setProperty('--read', Math.max(0, Math.min(1, scrollY / Math.max(1, distance))));
  }
  function scheduleProgress() {
    if (reduce.matches || framePending) return;
    framePending = true;
    requestAnimationFrame(renderProgress);
  }
  addEventListener('scroll', scheduleProgress, { passive: true });
  addEventListener('resize', scheduleProgress);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleProgress).observe(document.body);
  reduce.addEventListener('change', () => {
    syncMotion();
    scheduleProgress();
  });
  scheduleProgress();
})();
