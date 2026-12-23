'use strict';
(function () {
  const avatar = document.getElementById('orb');
  const input = document.getElementById('command-input');
  if (!avatar || !input) return;
  const motion = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };
  const clamp = value => Math.max(-1, Math.min(1, value));

  function gaze(event) {
    if (motion.matches || event.isPrimary === false) return;
    const { left, top, width, height } = avatar.getBoundingClientRect();
    if (width <= 0 || height <= 0 || !Number.isFinite(event.clientX) || !Number.isFinite(event.clientY)) return;
    const x = clamp(2 * (event.clientX - left) / width - 1) * 8;
    const y = clamp(2 * (event.clientY - top) / height - 1) * 5;
    avatar.style.setProperty('--gaze-x', x.toFixed(2) + 'px');
    avatar.style.setProperty('--gaze-y', y.toFixed(2) + 'px');
  }

  function reset() {
    avatar.style.removeProperty('--gaze-x');
    avatar.style.removeProperty('--gaze-y');
  }

  // The native button dispatches click for touch, mouse, Enter, and Space.
  avatar.addEventListener('click', () => { reset(); input.focus(); });
  avatar.addEventListener('pointermove', gaze);
  avatar.addEventListener('pointerdown', gaze);
  avatar.addEventListener('pointerleave', reset);
  avatar.addEventListener('pointercancel', reset);
  avatar.addEventListener('pointerup', event => { if (event.pointerType !== 'mouse') reset(); });
  if (typeof motion.addEventListener === 'function') motion.addEventListener('change', reset);
})();
