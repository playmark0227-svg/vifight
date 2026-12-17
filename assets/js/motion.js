// A still image is the default including when a browser blocks the film.
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.site-header');
  const sculpture = document.querySelector('.sculpture');
  const film = sculpture.querySelector('video');
  const turn = sculpture.querySelector('.turn');
  let inFrame = false;
  let autoPlay = !navigator.connection?.saveData;

  function updateButton() {
    const playing = !film.paused && !film.ended;
    sculpture.classList.toggle('playing', playing);
    turn.setAttribute('aria-label', playing ? '回転を一時停止' : '立体のVを回す');
  }

  function play() {
    film.muted = true;
    if (!film.src) film.src = film.dataset.src;
    film.play().catch(updateButton);
  }

  function syncFilm() {
    turn.hidden = reduce.matches || !!film.error;
    if (turn.hidden || !inFrame || document.hidden) {
      film.pause();
      sculpture.classList.remove('show-film');
    } else if (autoPlay) {
      autoPlay = false;
      play();
    }
  }
  film.addEventListener('playing', () => {
    sculpture.classList.add('show-film');
    updateButton();
  });
  film.addEventListener('pause', updateButton);
  film.addEventListener('error', syncFilm);
  film.addEventListener('ended', () => {
    sculpture.classList.remove('show-film');
    updateButton();
  });
  turn.addEventListener('click', () => {
    if (film.paused) play();
    else film.pause();
  });
  document.addEventListener('visibilitychange', syncFilm);

  if ('IntersectionObserver' in window) {
    // The top edge can still intersect the viewport behind the fixed menu.
    new IntersectionObserver(([entry]) => {
      inFrame = entry.intersectionRatio >= .15;
      syncFilm();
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
    syncFilm();
    scheduleProgress();
  });
  scheduleProgress();
})();
