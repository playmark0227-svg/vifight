// The two gallery pages create fresh cards whenever a filter is selected.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const works = document.querySelector('.wk-grid');
const lightboxImage = document.getElementById('lb-img');

if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    let order = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal.unobserve(entry.target);
      if (reducedMotion.matches) continue;
      if (entry.target.matches('.work-tile')) {
        entry.target.style.setProperty('--delay', Math.min(order++, 3) * 45 + 'ms');
      }
      entry.target.classList.add('gallery-entered');
    }
  });
  reveal.observe(document.querySelector('.gallery-cta'));

  if (works) {
    const register = () => {
      for (const tile of works.querySelectorAll('.work-tile')) reveal.observe(tile);
    };
    register();
    new MutationObserver(changes => {
      for (const change of changes) {
        for (const old of change.removedNodes) {
          if (old.nodeType === Node.ELEMENT_NODE) reveal.unobserve(old);
        }
      }
      register();
    }).observe(works, { childList: true });
  }
}

// Also run when the next image is selected with the arrow keys.
lightboxImage?.addEventListener('load', () => {
  if (reducedMotion.matches || !lightboxImage.closest('.open') || !lightboxImage.animate) return;
  lightboxImage.animate([
    { opacity: .3, transform: 'scale(.965)' },
    { opacity: 1, transform: 'none' }
  ], { duration: 330, easing: 'cubic-bezier(.2,.74,.22,1)' });
});
