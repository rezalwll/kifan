import Lenis from './lenis.js';

export function mountSmoothScroll() {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let smoothScroll;

  function updateSmoothScroll() {
    if (reducedMotion.matches) {
      smoothScroll?.destroy();
      smoothScroll = undefined;
      return;
    }

    smoothScroll ??= new Lenis({
      autoRaf: true,
      allowNestedScroll: true,
      duration: 2,
      easing: progress => Math.min(1, 1.001 - 2 ** (-10 * progress)),
      stopInertiaOnNavigate: true,
      syncTouch: false,
      virtualScroll: ({ deltaX, deltaY, event }) =>
        !event.defaultPrevented && !event.metaKey && !event.shiftKey &&
        (event.type !== 'wheel' || Math.abs(deltaY) >= Math.abs(deltaX)),
    });
  }

  reducedMotion.addEventListener('change', updateSmoothScroll);
  updateSmoothScroll();

  return () => {
    reducedMotion.removeEventListener('change', updateSmoothScroll);
    smoothScroll?.destroy();
  };
}
