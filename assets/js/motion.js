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

  // Project the two paper wings around their separate shoulder folds.
  // Sample the downstroke and recovery once. Web Animations handles playback.
  const poster = document.querySelector('.aviary');
  const lift = poster.querySelector('.takeoff');
  let flight = [];
  let firstFlight = true;
  let visible = false;
  function fly() {
    if (reduce.matches || document.hidden || !visible || flight.length) return;
    firstFlight = false;
    const segments = 64;
    const tracks = {
      '.wing-b': [], '.wing-a': [], '.glide': [], '.tail': [], '.dial': []
    };
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const swell = Math.sin(t * Math.PI) ** 2;
      const beat = Math.sin(t * Math.PI * 2) ** 2 * (1 - .38 * t);
      const arc = beat * 1.44;
      const near = Math.cos(arc);
      const far = Math.cos(.78 * arc);
      const reach = Math.sin(arc);
      tracks['.wing-b'].push({ transform: 'matrix(1,0,' + (-.08 * reach) + ',' + near + ',0,0)' });
      tracks['.wing-a'].push({ transform: 'matrix(1,0,' + (.15 * reach) + ',' + far + ',0,0)' });
      tracks['.tail'].push({ transform: 'rotate(' + (beat * 4) + 'deg)' });
      tracks['.glide'].push({ transform: 'translate(' + (-29 * swell) + 'px,' +
        (beat * -30 - 5 * swell) + 'px) rotate(' + (beat * 2.5) + 'deg)' });
      tracks['.dial'].push({ transform: 'rotate(' + (Math.sin(t * 2 * Math.PI) * 9 * swell) + 'deg)' });
    }
    flight = Object.entries(tracks).map(([selector, frames]) =>
      poster.querySelector(selector).animate(frames, { duration: 2480 }));
    poster.classList.add('in-flight');
    lift.setAttribute('aria-label', '羽ばたきを止める');
    flight[0].onfinish = land;
  }

  function land() {
    flight.forEach(track => track.cancel());
    flight = [];
    poster.classList.remove('in-flight');
    lift.setAttribute('aria-label', 'タンチョウを羽ばたかせる');
  }

  function syncFlight() {
    lift.hidden = reduce.matches || !poster.animate;
    if (lift.hidden || document.hidden || !visible) land();
    else if (firstFlight) fly();
  }
  lift.addEventListener('click', () => flight.length ? land() : fly());
  document.addEventListener('visibilitychange', syncFlight);
  reduce.addEventListener('change', syncFlight);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .15;
      syncFlight();
    }, { threshold: .15 }).observe(poster);
  } else {
    visible = true;
    syncFlight();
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
