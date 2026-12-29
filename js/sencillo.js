'use strict';
(() => {
  const page = document.querySelector('.page-sencillo');
  if (!page) return;
  const journeys = page.querySelector('[data-sen-journeys]');
  if (journeys) {
    const choices = [...journeys.querySelectorAll('[data-journey]')];
    const panels = [...journeys.querySelectorAll('.sen-journey-scroll')];
    function select(index, focus = false) {
      choices.forEach((choice, i) => choice.setAttribute('aria-pressed', String(i === index)));
      panels.forEach((panel, i) => { panel.hidden = i !== index; if (i === index) panel.scrollLeft = 0; });
      if (focus) choices[index].focus();
    }
    choices.forEach((button, i) => {
      button.addEventListener('click', () => select(i));
      button.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        select(event.key === 'Home' ? 0 : event.key === 'End' ? choices.length - 1 : (i + (event.key === 'ArrowRight' ? 1 : -1) + choices.length) % choices.length, true);
      });
    });
    select(0);
  }
  // The actual source, if supplied, is played natively. No third-party
  // substitute, external embedded link, autoplay, or simulated mockup.
  const video = document.getElementById('sencillo-prototype');
  const status = document.getElementById('sencillo-video-status');
  if (video && status && video.querySelector('source[src]')) {
    video.hidden = false;
    status.hidden = true;
    const showError = () => { video.hidden = true; status.hidden = false; };
    video.addEventListener('error', showError);
    video.querySelector('source').addEventListener('error', showError);
    if (video.error) showError();
  }
})();
