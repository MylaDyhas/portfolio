'use strict';
{
  const decoration = document.querySelector('.morph-cursor');
  const root = document.documentElement;
  const capable = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const controls = 'button, summary, a, [role="button"]';
  let active = false;
  let frame = 0;
  let lastFrame = 0;
  let x = 0;
  let y = 0;
  let targetX = 0;
  let targetY = 0;

  function position() {
    decoration.style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0)';
  }

  function identify(target) {
    const control = target?.closest(controls);
    const card = target?.closest('.project-card');
    const next = control && !control.matches('.project-card__link')
      ? 'button'
      : card ? 'project' : 'default';
    if (decoration.dataset.state !== next) decoration.dataset.state = next;
  }

  function animate(now) {
    frame = 0;
    if (!active) return;
    const elapsed = lastFrame ? Math.min(now - lastFrame, 50) : 16;
    lastFrame = now;
    const blend = 1 - Math.exp(-elapsed / 53);
    x += (targetX - x) * blend;
    y += (targetY - y) * blend;
    if (Math.hypot(targetX - x, targetY - y) < .35) {
      x = targetX;
      y = targetY;
      lastFrame = 0;
    } else {
      frame = requestAnimationFrame(animate);
    }
    position();
  }

  function stop() {
    active = false;
    root.classList.remove('morph-cursor-active');
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    lastFrame = 0;
    decoration.dataset.state = 'default';
  }

  document.addEventListener('pointermove', event => {
    if (!capable.matches || event.pointerType !== 'mouse') {
      if (active) stop();
      return;
    }
    targetX = event.clientX;
    targetY = event.clientY;
    identify(event.target);
    if (!active) {
      x = targetX;
      y = targetY;
      position();
      active = true;
      root.classList.add('morph-cursor-active');
    } else if (!frame) {
      frame = requestAnimationFrame(animate);
    }
  }, { passive: true });

  window.addEventListener('scroll', () => {
    if (active) identify(document.elementFromPoint(targetX, targetY));
  }, { passive: true });
  root.addEventListener('pointerleave', stop, { passive: true });
  document.addEventListener('pointercancel', stop, { passive: true });
  document.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse') stop();
  }, { passive: true });
  document.addEventListener('keydown', event => {
    if (event.key === 'Tab') stop();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  window.addEventListener('blur', stop);
  capable.addEventListener('change', stop);
}

