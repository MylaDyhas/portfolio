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

  // Short, dashed motion trace, independent of the existing cursor morph and title particles.
  const trail = document.body.classList.contains('page-portfolio') ? document.createElement('canvas') : null;
  const trailContext = trail?.getContext('2d');
  const traceLifetime = 360;
  const traceLimit = 220;
  let traceFrame = 0;
  let previous = null;
  let traceOffset = 0;
  let segments = [];
  let traceWidth = 0;
  let traceHeight = 0;
  if (trailContext) {
    trail.className = 'cursor-trail';
    trail.setAttribute('aria-hidden', 'true');
    document.body.append(trail);
  }

  function resizeTrace() {
    if (!trailContext) return;
    traceWidth = window.innerWidth;
    traceHeight = window.innerHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    trail.width = Math.round(traceWidth * scale);
    trail.height = Math.round(traceHeight * scale);
    trailContext.setTransform(scale, 0, 0, scale, 0, 0);
  }

  function clearTrace() {
    if (traceFrame) cancelAnimationFrame(traceFrame);
    traceFrame = 0;
    previous = null;
    traceOffset = 0;
    segments = [];
    trailContext?.clearRect(0, 0, traceWidth, traceHeight);
  }

  function drawTrace(now) {
    traceFrame = 0;
    if (!trailContext) return;
    trailContext.clearRect(0, 0, traceWidth, traceHeight);
    segments = segments.filter(segment => now - segment.time < traceLifetime);
    const context = trailContext;
    context.strokeStyle = root.dataset.theme === 'light' ? '#08080a' : '#f5f3ef';
    context.lineWidth = 2;
    context.lineCap = 'round';
    context.setLineDash([6, 5]);
    let distance = 0;
    for (let i = segments.length - 1; i >= 0; i--) {
      const segment = segments[i];
      const remaining = traceLimit - distance;
      if (remaining <= 0) break;
      const length = Math.min(segment.length, remaining);
      distance += length;
      const fraction = length / segment.length;
      const life = Math.max(0, 1 - Math.max(0, now - segment.time - 60) / (traceLifetime - 60));
      context.globalAlpha = .9 * life * Math.max(.18, 1 - distance / (traceLimit * 1.2));
      context.lineDashOffset = -(segment.offset + segment.length - length) % 11;
      context.beginPath();
      context.moveTo(segment.x2 + (segment.x1 - segment.x2) * fraction, segment.y2 + (segment.y1 - segment.y2) * fraction);
      context.lineTo(segment.x2, segment.y2);
      context.stroke();
    }
    context.globalAlpha = 1;
    if (segments.length) traceFrame = requestAnimationFrame(drawTrace);
  }

  function traceMove(event) {
    if (!trailContext) return;
    if (traceWidth !== window.innerWidth || traceHeight !== window.innerHeight) { clearTrace(); resizeTrace(); }
    const now = performance.now();
    const current = { x: event.clientX, y: event.clientY, time: now };
    if (previous) {
      const elapsed = Math.max(now - previous.time, 1);
      const length = Math.hypot(current.x - previous.x, current.y - previous.y);
      if (elapsed < 120 && length >= 4 && length / elapsed > .58) {
        segments.push({ x1: previous.x, y1: previous.y, x2: current.x, y2: current.y, time: now, length, offset: traceOffset });
        traceOffset += length;
        if (segments.length > 64) segments.shift();
        if (!traceFrame) traceFrame = requestAnimationFrame(drawTrace);
      } else if (elapsed >= 120) { traceOffset = 0; }
    }
    previous = current;
  }

  function position() {
    decoration.style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0)';
  }

  function identify(target) {
    const control = target?.closest(controls);
    const card = target?.closest('.project-card');
    const next = control && !control.matches('.project-card__link')
      ? 'button'
      : card ? 'project' : target?.closest('.page-portfolio .hero__title') ? 'title' : 'default';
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
    clearTrace();
  }

  document.addEventListener('pointermove', event => {
    if (!capable.matches || event.pointerType !== 'mouse') {
      if (active) stop();
      return;
    }
    traceMove(event);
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

