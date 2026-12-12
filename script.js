// Play the service videos only while they are on screen, and never for people who asked for less motion.
(() => {
  const videos = document.querySelectorAll('.service video');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm) {
    videos.forEach(v => { v.controls = true; });
    return;
  }
  if (!('IntersectionObserver' in window)) {
    videos.forEach(v => { v.preload = 'auto'; v.play().catch(() => {}); });
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) target.play().catch(() => {});
      else target.pause();
    });
  }, { threshold: 0.4 });
  videos.forEach(v => io.observe(v));
})();
