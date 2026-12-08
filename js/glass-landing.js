(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove('lp-reveal-pending');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.search-lp > .lp-section').forEach(section => {
    section.classList.add('lp-reveal');
    if (section.getBoundingClientRect().top > innerHeight) section.classList.add('lp-reveal-pending');
    observer.observe(section);
  });
})();
