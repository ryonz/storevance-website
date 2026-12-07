(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;
  const targets = document.querySelectorAll([
    '.seo-entry', '.concept-photo', '.concept-copy', '.services-editorial-intro',
    '.business-overview-card', '.products-section > .section-heading', '.product-panel',
    '.process-section > .section-heading', '.flow-intro', '.engagement-flow > li',
    '.columns-section > .section-heading', '.columns-intro', '.column-card',
    '.columns-note-link', '.home-contact'
  ].join(','));
  const reveal = element => {
    element.classList.remove('reveal-pending');
    observer.unobserve(element);
  };
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) reveal(entry.target); });
  }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
  targets.forEach(element => {
    // Keep the initial viewport and anchor destinations readable immediately.
    if (element.getBoundingClientRect().top < innerHeight) return;
    element.classList.add('scroll-reveal', 'reveal-pending');
    observer.observe(element);
  });
  document.addEventListener('focusin', event => {
    const element = event.target.closest('.reveal-pending');
    if (element) reveal(element);
  });
  reducedMotion.addEventListener('change', event => {
    if (event.matches) {
      targets.forEach(reveal);
      observer.disconnect();
    }
  });
})();
