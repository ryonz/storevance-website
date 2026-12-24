(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;
  const targets = document.querySelectorAll([
    '.home-sections .section-heading', '.sv-lead', '.sv-grid > article', '.sv-other',
    '.concept-photo', '.concept-copy > *', '.flow-intro', '.engagement-flow > li',
    '.sv-rates', '.columns-intro', '.columns-topics', '.column-card', '.columns-empty',
    '.columns-note-link', '.home-contact > :not(.section-heading)', '.home > footer'
  ].join(','));
  const reveal = element => {
    element.classList.remove('reveal-pending');
    observer.unobserve(element);
  };
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) reveal(entry.target); });
  }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
  const watch = element => {
    // Keep the initial viewport and anchor destinations readable immediately.
    if (element.getBoundingClientRect().top < innerHeight) return;
    element.classList.add('scroll-reveal', 'reveal-pending');
    observer.observe(element);
  };
  targets.forEach(watch);
  // The note feed can replace the initial cards after the page has loaded.
  const grid = document.querySelector('.home-sections .columns-grid');
  const feed = new MutationObserver(records => {
    for (const record of records) {
      record.removedNodes.forEach(node => { if (node.nodeType === 1) observer.unobserve(node); });
      record.addedNodes.forEach(node => { if (node.matches?.('.column-card')) watch(node); });
    }
  });
  if (grid) feed.observe(grid, {childList:true});
  document.addEventListener('focusin', event => {
    const element = event.target.closest('.reveal-pending');
    if (element) reveal(element);
  });
  reducedMotion.addEventListener('change', event => {
    if (event.matches) {
      feed.disconnect();
      document.querySelectorAll('.reveal-pending').forEach(reveal);
      observer.disconnect();
    }
  });
})();
