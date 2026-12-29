'use strict';
const menuButton = document.querySelector('.menu-link');
const menu = document.getElementById('main-menu');
const language = document.querySelector('.language');
const languageButton = language.querySelector('.language__toggle');
const languageList = document.getElementById('language-list');
const languageChoices = [...languageList.querySelectorAll('[data-lang]')];
const selectedLanguage = language.querySelector('.language__current');
const ids = { en: 'EN', de: 'DE', uk: 'UA', ru: 'RU', es: 'ES' };
const cardGrid = document.querySelector('.projects__grid');
const cards = [...(cardGrid?.querySelectorAll('[data-tags]') ?? [])];
const tags = [...(cardGrid?.querySelectorAll('button[data-tag]') ?? [])];
const status = document.getElementById('filter-status');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let chosen = 'en';
let messages = {};
let activeTag = '';
let filterRevision = 0;
let localeRevision = 0;
let fadeTimer;

function isOpen(button) { return button.getAttribute('aria-expanded') === 'true'; }

function setPanel(button, panel, open) {
  button.setAttribute('aria-expanded', String(open));
  panel.inert = !open;
  panel.classList.toggle('is-open', open);
}

function setMenu(open, restoreFocus = false, focusInside = true) {
  if (open) setLanguage(false);
  setPanel(menuButton, menu, open);
  menuButton.setAttribute('aria-label', messages[open ? 'menu_close' : 'menu_open'] || (open ? 'Close navigation' : 'Open navigation'));
  if (open && focusInside) menu.querySelector('a').focus({ preventScroll: true });
  else if (restoreFocus) menuButton.focus({ preventScroll: true });
}

function setLanguage(open, restoreFocus = false, focusInside = true) {
  if (open) {
    setMenu(false);
    setPanel(languageButton, languageList, true);
    if (focusInside) languageList.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
  } else {
    setPanel(languageButton, languageList, false);
    if (restoreFocus) languageButton.focus({ preventScroll: true });
  }
}

function pagePath(url) {
  return url.pathname.replace(/\/index\.html$/, '/');
}

function syncCurrentLink() {
  const page = new URL(location.href);
  const state = link => {
    const url = new URL(link.href);
    if (url.origin !== page.origin || pagePath(url) !== pagePath(page)) return null;
    if (!url.hash) return 'page';
    if (url.hash === page.hash || (!page.hash && url.hash === '#home')) return 'location';
    return null;
  };
  const links = [...menu.querySelectorAll('a')];
  const current = links.find(link => state(link) === 'location') || links.find(link => state(link) === 'page');
  for (const link of links) {
    if (link === current) link.setAttribute('aria-current', state(link));
    else link.removeAttribute('aria-current');
  }
}

const keyboardOrOtherPage = event => !document.body.classList.contains('page-portfolio') || event.detail === 0;
menuButton.addEventListener('click', event => setMenu(!isOpen(menuButton), true, keyboardOrOtherPage(event)));
languageButton.addEventListener('click', event => setLanguage(!isOpen(languageButton), true, keyboardOrOtherPage(event)));
window.addEventListener('hashchange', syncCurrentLink);
menu.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  setMenu(false);
  const url = new URL(link.href);
  const page = new URL(location.href);
  if (!url.hash || url.origin !== page.origin || pagePath(url) !== pagePath(page)) return;
  const target = document.getElementById(url.hash.slice(1));
  if (!target) return;
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    if (isOpen(languageButton)) setLanguage(false, true);
    else if (isOpen(menuButton)) setMenu(false, true);
    else return;
    event.preventDefault();
  }
  if (['ArrowDown', 'ArrowUp'].includes(event.key) && isOpen(languageButton) && languageList.contains(document.activeElement)) {
    const current = languageChoices.indexOf(document.activeElement);
    const step = event.key === 'ArrowDown' ? 1 : -1;
    languageChoices[(current + step + languageChoices.length) % languageChoices.length].focus({ preventScroll: true });
    event.preventDefault();
  }
});
document.addEventListener('pointerdown', event => {
  if (!language.contains(event.target) && isOpen(languageButton)) {
    setLanguage(false, languageList.contains(document.activeElement));
  }
  if (!menu.contains(event.target) && !menuButton.contains(event.target) && isOpen(menuButton)) {
    setMenu(false, menu.contains(document.activeElement));
  }
});
language.addEventListener('focusout', event => {
  if (event.relatedTarget && !language.contains(event.relatedTarget) && isOpen(languageButton)) setLanguage(false);
});

// Desktop pointer dismissal: the trigger and its panel are one interactive region.
// A brief grace period bridges the gap and the slide animation; touch and keyboard stay click-driven.
if (document.body.classList.contains('page-portfolio')) {
  const desktopPointer = window.matchMedia('(min-width: 64.0625rem) and (hover: hover) and (pointer: fine)');
  function dismissOnPointerExit(button, panel, close) {
    let timer = null;
    const cancel = () => { if (timer !== null) window.clearTimeout(timer); timer = null; };
    const keyboardActive = () => document.body.classList.contains('home-keyboard-nav');
    const inside = target => target instanceof Node && (button.contains(target) || panel.contains(target));
    const handleExit = event => {
      if (!desktopPointer.matches || event.pointerType !== 'mouse' || !isOpen(button) || keyboardActive() || inside(event.relatedTarget)) return;
      if (timer !== null) return;
      timer = window.setTimeout(() => {
        timer = null;
        if (desktopPointer.matches && isOpen(button) && !keyboardActive() && !button.matches(':hover') && !panel.matches(':hover')) close(false);
      }, 300);
    };
    for (const region of [button, panel]) {
      region.addEventListener('pointerenter', cancel);
      region.addEventListener('pointerleave', handleExit);
    }
    new MutationObserver(cancel).observe(button, { attributes: true, attributeFilter: ['aria-expanded'] });
    desktopPointer.addEventListener('change', cancel);
  }
  dismissOnPointerExit(menuButton, menu, setMenu);
  dismissOnPointerExit(languageButton, languageList, setLanguage);
}

// The whole strip can be paused on explicit click/tap or keyboard activation.
// There is no separate play control; it always starts moving at a constant slow speed.
const marqueeStrips = [...document.querySelectorAll('.marquee')];
function syncMarqueeSpeed() {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  for (const strip of marqueeStrips) {
    const width = strip.querySelector('.marquee__cycle')?.getBoundingClientRect().width;
    if (width > 0) strip.style.setProperty('--marquee-duration', `${(width / (rem * 1.1)).toFixed(3)}s`);
  }
}
for (const strip of marqueeStrips.filter(node => node.getAttribute('role') === 'button')) {
  const toggle = () => strip.setAttribute('aria-pressed', String(strip.getAttribute('aria-pressed') !== 'true'));
  strip.addEventListener('click', toggle);
  strip.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle(); }
  });
}
const marqueeResize = new ResizeObserver(syncMarqueeSpeed);
for (const strip of marqueeStrips) {
  const cycle = strip.querySelector('.marquee__cycle');
  if (cycle) marqueeResize.observe(cycle);
}
document.fonts.ready.then(syncMarqueeSpeed);
syncMarqueeSpeed();

// Keep the control under the pointer when earlier content changes height.
function preserveControlTop(control, top) {
  if (!control?.isConnected || !control.getClientRects().length) return;
  const delta = control.getBoundingClientRect().top - top;
  if (Math.abs(delta) >= 1) window.scrollBy({ top: delta, behavior: 'instant' });
}

let skillAnchorFrame;
const cancelSkillAnchor = () => cancelAnimationFrame(skillAnchorFrame);
for (const list of document.querySelectorAll('.skills__list')) list.addEventListener('click', event => {
  const summary = event.target.closest('summary.skill__row');
  if (!summary) return;
  cancelSkillAnchor();
  const top = summary.getBoundingClientRect().top;
  const duration = parseFloat(getComputedStyle(summary.parentElement).getPropertyValue('--skill-motion')) || 0;
  let start;
  const pin = now => {
    start ??= now;
    preserveControlTop(summary, top);
    if (now - start < duration + 32) skillAnchorFrame = requestAnimationFrame(pin);
  };
  skillAnchorFrame = requestAnimationFrame(pin);
});
window.addEventListener('wheel', cancelSkillAnchor, { passive: true });
window.addEventListener('touchstart', cancelSkillAnchor, { passive: true });
window.addEventListener('keydown', event => {
  if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', 'Tab'].includes(event.key)) cancelSkillAnchor();
});

function updateStatus() {
  if (!status) return;
  const count = cards.filter(card => !card.hidden).length;
  status.textContent = (messages.filter_status || 'Projects shown: {count}').replace('{count}', count);
}

function applyFilter(tag, button) {
  activeTag = tag === activeTag ? '' : tag;
  for (const control of tags) control.setAttribute('aria-pressed', String(control.dataset.tag === activeTag));
  const shouldShow = card => !activeTag || card.dataset.tags.split(' ').includes(activeTag);
  const revision = ++filterRevision;
  window.clearTimeout(fadeTimer);
  const outgoing = cards.some(card => !shouldShow(card) && !card.hidden);
  for (const card of cards) {
    card.classList.toggle('is-exiting', !shouldShow(card) && !card.hidden);
    card.classList.remove('is-entering');
  }
  function reflow() {
    if (revision !== filterRevision) return;
    const previouslyFocused = document.activeElement;
    const before = new Map(cards.filter(c => !c.hidden && shouldShow(c)).map(c => [c,c.getBoundingClientRect()]));
    const controlTop = button?.getBoundingClientRect().top;
    const previouslyHidden = new Set(cards.filter(card => card.hidden));
    for (const card of cards) {
      card.hidden = !shouldShow(card);
      card.inert = card.hidden;
      card.classList.remove('is-exiting');
    }
    if (Number.isFinite(controlTop)) preserveControlTop(button, controlTop);
    for (const card of cards) {
      const wasHidden = previouslyHidden.has(card);
      if (card.hidden || reducedMotion.matches) continue;
      if (wasHidden) card.classList.add('is-entering');
      if (before.has(card)) {
        const old = before.get(card), next = card.getBoundingClientRect();
        card.style.transition = 'none';
        card.style.translate = (old.x - next.x) + 'px ' + (old.y - next.y) + 'px';
      }
    }
    const focusedCard = previouslyFocused?.closest('[data-tags]');
    if (focusedCard?.hidden) {
      const next = tags.find(control => !control.closest('[data-tags]').hidden && control.dataset.tag === activeTag) || button;
      next?.focus({ preventScroll: true });
    }
    cardGrid.getBoundingClientRect();
    requestAnimationFrame(() => {
      if (revision !== filterRevision) return;
      for (const card of cards) {
        card.style.removeProperty('transition');
        card.style.removeProperty('translate');
        card.classList.remove('is-entering');
      }
    });
    updateStatus();
  }
  if (outgoing && !reducedMotion.matches) {
    const raw = getComputedStyle(document.documentElement).getPropertyValue('--filter-duration').trim();
    fadeTimer = window.setTimeout(reflow, raw.endsWith('ms') ? parseFloat(raw) : parseFloat(raw) * 1000);
  } else reflow();
}
cardGrid?.addEventListener('click', event => {
  const button = event.target.closest('button[data-tag]');
  if (button) applyFilter(button.dataset.tag, button);
});

const localeCache = new Map();
const cvFiles = {
  en: 'assets/cv/Liudmyla-Dyhas-CV-EN.pdf?v=20261229-0819',
  de: 'assets/cv/Liudmyla-Dyhas-CV-DE.pdf?v=20261229-0828'
};
function updateCVLinks(code) {
  const href = code === 'de' ? cvFiles.de : cvFiles.en;
  for (const cv of document.querySelectorAll('.social-button--cv')) {
    cv.setAttribute('href', href);
  }
}
async function setLocale(code, persist = true) {
  if (!Object.hasOwn(ids, code)) return;
  const revision = ++localeRevision;
  try {
    if (!localeCache.has(code)) {
      const response = await fetch('assets/locales/' + code + '.json?v=20261229-contact-form-zossen');
      if (!response.ok) throw new Error('Language file could not be loaded: ' + code);
      localeCache.set(code, await response.json());
    }
    if (revision !== localeRevision) return;
    messages = localeCache.get(code);
    chosen = code;
    document.documentElement.lang = code;
    for (const [selector, data, attribute] of [
      ['[data-i18n]', 'i18n', null],
      ['[data-i18n-label]', 'i18nLabel', 'aria-label'],
      ['[data-i18n-title]', 'i18nTitle', 'title'],
      ['[data-i18n-alt]', 'i18nAlt', 'alt'],
      ['[data-i18n-placeholder]', 'i18nPlaceholder', 'placeholder']
    ]) {
      for (const el of document.querySelectorAll(selector)) {
        const value = messages[el.dataset[data]];
        if (typeof value !== 'string') continue;
        if (attribute) el.setAttribute(attribute, value);
        else el.textContent = value;
      }
    }
    updateCVLinks(code);
    selectedLanguage.textContent = ids[code];
    languageButton.setAttribute('aria-label', messages.language + ': ' + ids[code]);
    menuButton.setAttribute('aria-label', messages[isOpen(menuButton) ? 'menu_close' : 'menu_open']);
    languageChoices.forEach(option => option.setAttribute('aria-pressed', String(option.dataset.lang === code)));
    if (persist) { try { localStorage.setItem('portfolio-language', code); } catch { /* Settings may be unavailable in private mode. */ } }
    updateStatus();
  } catch (error) {
    console.error(error);
  }
}
languageList.addEventListener('click', event => {
  const option = event.target.closest('[data-lang]');
  if (!option) return;
  if (option.dataset.lang !== chosen) void setLocale(option.dataset.lang);
  setLanguage(false, true);
});
let initial = 'en';
try { initial = localStorage.getItem('portfolio-language') || 'en'; } catch { /* Keep English. */ }
void setLocale(Object.hasOwn(ids, initial) ? initial : 'en', false);
syncCurrentLink();

