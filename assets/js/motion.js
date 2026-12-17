// Finite animations and scroll effects for the main site.
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const masthead = document.querySelector('.site-header');
  const mark = document.querySelector('.blueprint');
  const replay = document.createElement('button');
  replay.type = 'button';
  replay.className = 'replay';
  replay.setAttribute('aria-label', 'ViFightのロゴアニメーションを再生');
  mark.append(replay);

  // The separate SVG pieces only exist visually while the mark is drawing.
  function finishDrawing() { mark.classList.remove('drawing', 'replaying'); }
  mark.addEventListener('animationend', event => {
    if (event.animationName === 'handover') finishDrawing();
  });
  replay.addEventListener('click', () => {
    if (reduced.matches || mark.classList.contains('drawing')) return;
    mark.classList.add('drawing', 'replaying');
  });
  // If the script arrived after the CSS intro, the end event has already fired.
  const image = mark.querySelector('img');
  if (reduced.matches || (image.getAnimations && !image.getAnimations().length)) finishDrawing();

  function letterSequence(node) {
    if (node.querySelector('.letter')) return;
    node.setAttribute('aria-label', node.textContent);
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    const parts = [];
    while (walker.nextNode()) parts.push(walker.currentNode);
    let order = 0;
    for (const text of parts) {
      text.replaceWith(...[...text.textContent].map(character => {
        const span = document.createElement('span');
        span.className = 'letter';
        span.textContent = character;
        span.style.setProperty('--order', order++);
        span.setAttribute('aria-hidden', 'true');
        return span;
      }));
    }
  }
  if (!reduced.matches) letterSequence(document.querySelector('.hero h1'));

  // Only animate the cards currently entering the viewport. No delay piles up
  // when the visitor jumps between sections or opens a deep link.
  const watched = [
    '[data-reveal]', '#selected-title', '.story', '.feature', '.work-item',
    '.offer-intro', '.service-map', '.more a', '.directory-links > *', '.footer-logo',
    '.service-item', '.flow-step', '.message', '.about-profile', '.contact-grid > *'
  ];
  const enter = new IntersectionObserver(entries => {
    let index = 0;
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      enter.unobserve(target);
      if (reduced.matches) continue;
      if (target.id === 'selected-title') letterSequence(target);
      if (target.matches('.feature, .story, .work-item')) {
        target.style.setProperty('--delay', Math.min(index++, 4) * 65 + 'ms');
      }
      target.classList.add('in-view');
    }
  });
  document.querySelectorAll(watched.join(',')).forEach(node => enter.observe(node));

  const strips = document.querySelector('.voices');
  const landscape = document.querySelector('.landscape');
  const photo = landscape.querySelector('picture');
  const lines = [...strips.children];
  const distances = [52, -76, 45, -62, 80];
  for (const row of [strips, document.querySelector('.service-map')]) {
    [...row.children].forEach((el, i) => el.style.setProperty('--delay', i * 70 + 'ms'));
  }

  const visible = new Set();
  const viewport = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) visible.add(target);
      else visible.delete(target);
      target.classList.toggle('motion-paused', !isIntersecting);
      if (isIntersecting && target === strips) strips.classList.add('in-view');
    }
    requestPaint();
  });
  [mark, strips, landscape].forEach(el => viewport.observe(el));

  // One frame per group of scroll/resize events. Read geometry before writing.
  let frame = 0;
  function requestPaint() {
    if (!frame && !reduced.matches && !document.hidden) frame = requestAnimationFrame(paint);
  }
  function progress(element) {
    const rect = element.getBoundingClientRect();
    return Math.min(1, Math.max(0, (innerHeight - rect.top) / (innerHeight + rect.height))) - .5;
  }
  function paint() {
    frame = 0;
    if (reduced.matches) return;
    const limit = Math.max(1, root.scrollHeight - innerHeight);
    const fraction = Math.min(1, Math.max(0, scrollY / limit));
    const shift = visible.has(strips) ? progress(strips) : null;
    const pan = visible.has(landscape) ? progress(landscape) : null;
    masthead.style.setProperty('--read', fraction.toFixed(4));
    if (shift !== null) {
      lines.forEach((el, i) => { el.style.translate = (shift * distances[i]).toFixed(2) + 'vw'; });
    }
    if (pan !== null) {
      photo.style.transform = 'translateY(' + (pan * 12).toFixed(2) + '%) scale(1.13)';
    }
  }
  window.addEventListener('scroll', requestPaint, { passive: true });
  window.addEventListener('resize', requestPaint);
  document.addEventListener('visibilitychange', () => {
    document.body.classList.toggle('motion-paused', document.hidden);
    requestPaint();
  });
  new ResizeObserver(requestPaint).observe(document.body);
  reduced.addEventListener('change', () => {
    finishDrawing();
    if (!reduced.matches) requestPaint();
    else {
      lines.forEach(el => el.style.removeProperty('translate'));
      photo.style.removeProperty('transform');
      masthead.style.removeProperty('--read');
    }
  });
  requestPaint();
})();
