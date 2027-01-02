'use strict';
(() => {
  // Set the actual GA4 measurement ID before enabling production analytics.
  const measurementId = '';
  const isLive = /^G-[A-Z0-9]+$/.test(measurementId) && location.hostname === 'myladyhas.github.io';
  const isPreview = ['localhost','127.0.0.1'].includes(location.hostname);
  if (!isLive && !isPreview) return;
  const key = 'portfolio-analytics-consent-v1';
  const expiry = 90 * 86400000;
  const copy = {
  "en": [
    "Privacy & cookies",
    "May I use Google Analytics to measure portfolio visits, returning visits and project views? No advertising. You can change your choice at any time.",
    "Accept statistics",
    "Only necessary",
    "More information",
    "With consent, Google Analytics uses cookies to recognise visits for up to 90 days. Page paths, device information, approximate location and usage may be processed by Google, including in the US. No message content is collected. You can withdraw consent here. Website owner: Liudmyla Dyhas (dygas11@gmail.com). Hosting: GitHub Pages. Contact me regarding access, correction, erasure and other data rights."
  ],
  "de": [
    "Datenschutz & Cookies",
    "Darf ich Google Analytics zur Messung von Besuchen, wiederkehrenden Besuchen und Projektaufrufen verwenden? Keine Werbung. Sie k\u00f6nnen Ihre Auswahl jederzeit \u00e4ndern.",
    "Statistik akzeptieren",
    "Nur notwendige",
    "Weitere Informationen",
    "Mit Ihrer Einwilligung verwendet Google Analytics Cookies zur Wiedererkennung von Besuchen f\u00fcr bis zu 90 Tage. Seitenpfade, Ger\u00e4teinformationen, ungef\u00e4hrer Standort und Nutzungsdaten k\u00f6nnen von Google auch in den USA verarbeitet werden. Keine Nachrichteninhalte werden erfasst. Sie k\u00f6nnen Ihre Einwilligung hier widerrufen. Verantwortliche: Liudmyla Dyhas (dygas11@gmail.com). Hosting: GitHub Pages. Kontaktieren Sie mich bez\u00fcglich Auskunft, Berichtigung, L\u00f6schung und weiterer Datenschutzrechte."
  ],
  "ru": [
    "\u041a\u043e\u043d\u0444\u0438\u0434\u0435\u043d\u0446\u0438\u0430\u043b\u044c\u043d\u043e\u0441\u0442\u044c \u0438 cookies",
    "\u041c\u043e\u0433\u0443 \u043b\u0438 \u044f \u0438\u0441\u043f\u043e\u043b\u044c\u0437\u043e\u0432\u0430\u0442\u044c Google Analytics \u0434\u043b\u044f \u043f\u043e\u0434\u0441\u0447\u0451\u0442\u0430 \u043f\u043e\u0441\u0435\u0449\u0435\u043d\u0438\u0439, \u043f\u043e\u0432\u0442\u043e\u0440\u043d\u044b\u0445 \u0432\u0438\u0437\u0438\u0442\u043e\u0432 \u0438 \u043f\u0440\u043e\u0441\u043c\u043e\u0442\u0440\u043e\u0432 \u043f\u0440\u043e\u0435\u043a\u0442\u043e\u0432? \u0411\u0435\u0437 \u0440\u0435\u043a\u043b\u0430\u043c\u044b. \u0412\u044b \u043c\u043e\u0436\u0435\u0442\u0435 \u0438\u0437\u043c\u0435\u043d\u0438\u0442\u044c \u0432\u044b\u0431\u043e\u0440 \u0432 \u043b\u044e\u0431\u043e\u0435 \u0432\u0440\u0435\u043c\u044f.",
    "\u041f\u0440\u0438\u043d\u044f\u0442\u044c \u0441\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043a\u0443",
    "\u0422\u043e\u043b\u044c\u043a\u043e \u043d\u0435\u043e\u0431\u0445\u043e\u0434\u0438\u043c\u043e\u0435",
    "\u041f\u043e\u0434\u0440\u043e\u0431\u043d\u0435\u0435",
    "\u0421 \u0432\u0430\u0448\u0435\u0433\u043e \u0441\u043e\u0433\u043b\u0430\u0441\u0438\u044f Google Analytics \u0438\u0441\u043f\u043e\u043b\u044c\u0437\u0443\u0435\u0442 cookies \u0434\u043b\u044f \u0443\u0447\u0451\u0442\u0430 \u043f\u043e\u0432\u0442\u043e\u0440\u043d\u044b\u0445 \u043f\u043e\u0441\u0435\u0449\u0435\u043d\u0438\u0439 \u0434\u043e 90 \u0434\u043d\u0435\u0439. \u041f\u0443\u0442\u0438 \u0441\u0442\u0440\u0430\u043d\u0438\u0446, \u0438\u043d\u0444\u043e\u0440\u043c\u0430\u0446\u0438\u044f \u043e\u0431 \u0443\u0441\u0442\u0440\u043e\u0439\u0441\u0442\u0432\u0435, \u043f\u0440\u0438\u043c\u0435\u0440\u043d\u043e\u0435 \u043c\u0435\u0441\u0442\u043e\u043f\u043e\u043b\u043e\u0436\u0435\u043d\u0438\u0435 \u0438 \u0434\u0430\u043d\u043d\u044b\u0435 \u043e\u0431 \u0438\u0441\u043f\u043e\u043b\u044c\u0437\u043e\u0432\u0430\u043d\u0438\u0438 \u043c\u043e\u0433\u0443\u0442 \u043e\u0431\u0440\u0430\u0431\u0430\u0442\u044b\u0432\u0430\u0442\u044c\u0441\u044f Google, \u0432 \u0442\u043e\u043c \u0447\u0438\u0441\u043b\u0435 \u0432 \u0421\u0428\u0410. \u0421\u043e\u0434\u0435\u0440\u0436\u0430\u043d\u0438\u0435 \u0441\u043e\u043e\u0431\u0449\u0435\u043d\u0438\u0439 \u043d\u0435 \u0441\u043e\u0431\u0438\u0440\u0430\u0435\u0442\u0441\u044f. \u0417\u0434\u0435\u0441\u044c \u043c\u043e\u0436\u043d\u043e \u043e\u0442\u043e\u0437\u0432\u0430\u0442\u044c \u0441\u043e\u0433\u043b\u0430\u0441\u0438\u0435. \u0412\u043b\u0430\u0434\u0435\u043b\u0435\u0446 \u0441\u0430\u0439\u0442\u0430: \u041b\u044e\u0434\u043c\u0438\u043b\u0430 \u0414\u044b\u0433\u0430\u0441 (dygas11@gmail.com). \u0425\u043e\u0441\u0442\u0438\u043d\u0433: GitHub Pages. \u041f\u043e \u0432\u043e\u043f\u0440\u043e\u0441\u0430\u043c \u0434\u043e\u0441\u0442\u0443\u043f\u0430, \u0438\u0441\u043f\u0440\u0430\u0432\u043b\u0435\u043d\u0438\u044f, \u0443\u0434\u0430\u043b\u0435\u043d\u0438\u044f \u0434\u0430\u043d\u043d\u044b\u0445 \u0438 \u0434\u0440\u0443\u0433\u0438\u0445 \u043f\u0440\u0430\u0432 \u0441\u0432\u044f\u0436\u0438\u0442\u0435\u0441\u044c \u0441\u043e \u043c\u043d\u043e\u0439."
  ],
  "uk": [
    "\u041a\u043e\u043d\u0444\u0456\u0434\u0435\u043d\u0446\u0456\u0439\u043d\u0456\u0441\u0442\u044c \u0456 cookies",
    "\u0427\u0438 \u043c\u043e\u0436\u0443 \u044f \u0432\u0438\u043a\u043e\u0440\u0438\u0441\u0442\u043e\u0432\u0443\u0432\u0430\u0442\u0438 Google Analytics \u0434\u043b\u044f \u043f\u0456\u0434\u0440\u0430\u0445\u0443\u043d\u043a\u0443 \u0432\u0456\u0434\u0432\u0456\u0434\u0443\u0432\u0430\u043d\u044c, \u043f\u043e\u0432\u0442\u043e\u0440\u043d\u0438\u0445 \u0432\u0456\u0437\u0438\u0442\u0456\u0432 \u0456 \u043f\u0435\u0440\u0435\u0433\u043b\u044f\u0434\u0456\u0432 \u043f\u0440\u043e\u0454\u043a\u0442\u0456\u0432? \u0411\u0435\u0437 \u0440\u0435\u043a\u043b\u0430\u043c\u0438. \u0412\u0438 \u043c\u043e\u0436\u0435\u0442\u0435 \u0437\u043c\u0456\u043d\u0438\u0442\u0438 \u0432\u0438\u0431\u0456\u0440 \u0431\u0443\u0434\u044c-\u043a\u043e\u043b\u0438.",
    "\u041f\u0440\u0438\u0439\u043d\u044f\u0442\u0438 \u0441\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043a\u0443",
    "\u041b\u0438\u0448\u0435 \u043d\u0435\u043e\u0431\u0445\u0456\u0434\u043d\u0435",
    "\u0414\u043e\u043a\u043b\u0430\u0434\u043d\u0456\u0448\u0435",
    "\u0417\u0430 \u0432\u0430\u0448\u043e\u044e \u0437\u0433\u043e\u0434\u043e\u044e Google Analytics \u0432\u0438\u043a\u043e\u0440\u0438\u0441\u0442\u043e\u0432\u0443\u0454 cookies \u0434\u043b\u044f \u043e\u0431\u043b\u0456\u043a\u0443 \u043f\u043e\u0432\u0442\u043e\u0440\u043d\u0438\u0445 \u0432\u0456\u0434\u0432\u0456\u0434\u0443\u0432\u0430\u043d\u044c \u0434\u043e 90 \u0434\u043d\u0456\u0432. \u0428\u043b\u044f\u0445\u0438 \u0441\u0442\u043e\u0440\u0456\u043d\u043e\u043a, \u0456\u043d\u0444\u043e\u0440\u043c\u0430\u0446\u0456\u044f \u043f\u0440\u043e \u043f\u0440\u0438\u0441\u0442\u0440\u0456\u0439, \u043f\u0440\u0438\u0431\u043b\u0438\u0437\u043d\u0435 \u043c\u0456\u0441\u0446\u0435\u0437\u043d\u0430\u0445\u043e\u0434\u0436\u0435\u043d\u043d\u044f \u0442\u0430 \u0434\u0430\u043d\u0456 \u043f\u0440\u043e \u0432\u0438\u043a\u043e\u0440\u0438\u0441\u0442\u0430\u043d\u043d\u044f \u043c\u043e\u0436\u0443\u0442\u044c \u043e\u0431\u0440\u043e\u0431\u043b\u044f\u0442\u0438\u0441\u044f Google, \u0437\u043e\u043a\u0440\u0435\u043c\u0430 \u0443 \u0421\u0428\u0410. \u0417\u043c\u0456\u0441\u0442 \u043f\u043e\u0432\u0456\u0434\u043e\u043c\u043b\u0435\u043d\u044c \u043d\u0435 \u0437\u0431\u0438\u0440\u0430\u0454\u0442\u044c\u0441\u044f. \u0422\u0443\u0442 \u043c\u043e\u0436\u043d\u0430 \u0432\u0456\u0434\u043a\u043b\u0438\u043a\u0430\u0442\u0438 \u0437\u0433\u043e\u0434\u0443. \u0412\u043b\u0430\u0441\u043d\u0438\u0446\u044f: Liudmyla Dyhas (dygas11@gmail.com). \u0425\u043e\u0441\u0442\u0438\u043d\u0433: GitHub Pages. \u0429\u043e\u0434\u043e \u0434\u043e\u0441\u0442\u0443\u043f\u0443, \u0432\u0438\u043f\u0440\u0430\u0432\u043b\u0435\u043d\u043d\u044f, \u0432\u0438\u0434\u0430\u043b\u0435\u043d\u043d\u044f \u0434\u0430\u043d\u0438\u0445 \u0442\u0430 \u0456\u043d\u0448\u0438\u0445 \u043f\u0440\u0430\u0432 \u0437\u0432\u0435\u0440\u0442\u0430\u0439\u0442\u0435\u0441\u044f \u0434\u043e \u043c\u0435\u043d\u0435."
  ],
  "es": [
    "Privacidad y cookies",
    "\u00bfPuedo usar Google Analytics para medir visitas, visitas recurrentes y visualizaciones de proyectos? Sin publicidad. Puedes cambiar tu elecci\u00f3n en cualquier momento.",
    "Aceptar estad\u00edsticas",
    "Solo necesarias",
    "M\u00e1s informaci\u00f3n",
    "Con tu consentimiento, Google Analytics utiliza cookies para reconocer visitas durante un m\u00e1ximo de 90 d\u00edas. Google puede tratar las rutas de p\u00e1ginas, informaci\u00f3n del dispositivo, ubicaci\u00f3n aproximada y actividad, incluso en EE. UU. No se recoge el contenido de mensajes. Puedes retirar tu consentimiento aqu\u00ed. Responsable: Liudmyla Dyhas (dygas11@gmail.com). Alojamiento: GitHub Pages. Contacta conmigo para solicitar acceso, rectificaci\u00f3n, supresi\u00f3n u otros derechos de datos."
  ]
};
  let choice = null;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && Date.now() < saved.expires && ['accepted','necessary'].includes(saved.value)) choice = saved.value;
  } catch {}
  let loaded = false;
  function enableAnalytics() {
    if (!isLive || loaded || choice !== 'accepted') return;
    loaded = true;
    window['ga-disable-' + measurementId] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('consent','update',{analytics_storage:'granted'});
    window.gtag('js',new Date());
    window.gtag('config',measurementId,{allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:7776000,cookie_update:false,page_location:location.origin+location.pathname,page_referrer:document.referrer ? new URL(document.referrer).origin : '',send_page_view:true});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
    document.head.append(script);
  }
  function removeAnalyticsCookies() {
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.split('=')[0].trim();
      if (!/^_ga(?:_|$)/.test(name)) continue;
      for (const path of ['/','/portfolio','/portfolio/']) {
        document.cookie = name+'=; Max-Age=0; Path='+path;
        document.cookie = name+'=; Max-Age=0; Path='+path+'; Domain='+location.hostname;
      }
    }
  }
  const extra = {
  "en": [
    "Cookie settings",
    "Statistics",
    "Google Analytics: page views and returning visits.",
    "Necessary preferences are always enabled.",
    "Save selection",
    "Back",
    "Privacy policy",
    "Statistics are optional. Change or withdraw your choice at any time."
  ],
  "de": [
    "Cookie-Einstellungen",
    "Statistik",
    "Google Analytics: Seitenaufrufe und wiederkehrende Besuche.",
    "Notwendige Einstellungen sind immer aktiv.",
    "Auswahl speichern",
    "Zur\u00fcck",
    "Datenschutz",
    "Statistik ist freiwillig. Du kannst deine Auswahl jederzeit \u00e4ndern oder widerrufen."
  ],
  "ru": [
    "\u041d\u0430\u0441\u0442\u0440\u043e\u0439\u043a\u0438 cookies",
    "\u0421\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043a\u0430",
    "Google Analytics: \u043f\u0440\u043e\u0441\u043c\u043e\u0442\u0440\u044b \u0441\u0442\u0440\u0430\u043d\u0438\u0446 \u0438 \u043f\u043e\u0432\u0442\u043e\u0440\u043d\u044b\u0435 \u043f\u043e\u0441\u0435\u0449\u0435\u043d\u0438\u044f.",
    "\u041d\u0435\u043e\u0431\u0445\u043e\u0434\u0438\u043c\u044b\u0435 \u043d\u0430\u0441\u0442\u0440\u043e\u0439\u043a\u0438 \u0432\u0441\u0435\u0433\u0434\u0430 \u0432\u043a\u043b\u044e\u0447\u0435\u043d\u044b.",
    "\u0421\u043e\u0445\u0440\u0430\u043d\u0438\u0442\u044c \u0432\u044b\u0431\u043e\u0440",
    "\u041d\u0430\u0437\u0430\u0434",
    "\u041a\u043e\u043d\u0444\u0438\u0434\u0435\u043d\u0446\u0438\u0430\u043b\u044c\u043d\u043e\u0441\u0442\u044c",
    "\u0421\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043a\u0430 \u043d\u0435\u043e\u0431\u044f\u0437\u0430\u0442\u0435\u043b\u044c\u043d\u0430. \u0418\u0437\u043c\u0435\u043d\u0438\u0442\u044c \u0438\u043b\u0438 \u043e\u0442\u043e\u0437\u0432\u0430\u0442\u044c \u0441\u043e\u0433\u043b\u0430\u0441\u0438\u0435 \u043c\u043e\u0436\u043d\u043e \u0432 \u043b\u044e\u0431\u043e\u0435 \u0432\u0440\u0435\u043c\u044f."
  ],
  "uk": [
    "\u041d\u0430\u043b\u0430\u0448\u0442\u0443\u0432\u0430\u043d\u043d\u044f cookies",
    "\u0421\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043a\u0430",
    "Google Analytics: \u043f\u0435\u0440\u0435\u0433\u043b\u044f\u0434\u0438 \u0441\u0442\u043e\u0440\u0456\u043d\u043e\u043a \u0456 \u043f\u043e\u0432\u0442\u043e\u0440\u043d\u0456 \u0432\u0456\u0434\u0432\u0456\u0434\u0443\u0432\u0430\u043d\u043d\u044f.",
    "\u041d\u0435\u043e\u0431\u0445\u0456\u0434\u043d\u0456 \u043d\u0430\u043b\u0430\u0448\u0442\u0443\u0432\u0430\u043d\u043d\u044f \u0437\u0430\u0432\u0436\u0434\u0438 \u0443\u0432\u0456\u043c\u043a\u043d\u0435\u043d\u043e.",
    "\u0417\u0431\u0435\u0440\u0435\u0433\u0442\u0438 \u0432\u0438\u0431\u0456\u0440",
    "\u041d\u0430\u0437\u0430\u0434",
    "\u041a\u043e\u043d\u0444\u0456\u0434\u0435\u043d\u0446\u0456\u0439\u043d\u0456\u0441\u0442\u044c",
    "\u0421\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043a\u0430 \u043d\u0435\u043e\u0431\u043e\u0432\u2019\u044f\u0437\u043a\u043e\u0432\u0430. \u0417\u043c\u0456\u043d\u0438\u0442\u0438 \u0430\u0431\u043e \u0432\u0456\u0434\u043a\u043b\u0438\u043a\u0430\u0442\u0438 \u0437\u0433\u043e\u0434\u0443 \u043c\u043e\u0436\u043d\u0430 \u0431\u0443\u0434\u044c-\u043a\u043e\u043b\u0438."
  ],
  "es": [
    "Configuraci\u00f3n de cookies",
    "Estad\u00edsticas",
    "Google Analytics: p\u00e1ginas vistas y visitas recurrentes.",
    "Las preferencias necesarias siempre est\u00e1n activas.",
    "Guardar selecci\u00f3n",
    "Volver",
    "Privacidad",
    "Las estad\u00edsticas son opcionales. Puedes cambiar o retirar tu consentimiento en cualquier momento."
  ]
};
  const panel = document.createElement('section');
  panel.className = 'cookie-panel';
  panel.id = 'cookie-panel';
  panel.setAttribute('role','region');
  panel.setAttribute('aria-labelledby','cookie-heading');
  panel.hidden = Boolean(choice);
  panel.innerHTML = '<h2 id="cookie-heading"></h2><p class="cookie-panel__intro"></p><a class="cookie-panel__privacy" href="datenschutz.html"></a><div class="cookie-panel__preferences" hidden><label class="cookie-panel__option"><span><strong></strong><span class="cookie-panel__option-copy"></span></span><input type="checkbox" class="cookie-panel__switch" role="switch"></label><p class="cookie-panel__necessary"></p></div><div class="cookie-panel__actions"><button type="button" data-choice="accepted"></button><button type="button" data-choice="necessary"></button><button type="button" data-action="settings"></button><button type="button" data-action="save" hidden></button><button type="button" data-action="back" hidden></button></div>';
  document.body.append(panel);
  const settings = document.querySelector('.footer__legal-links .cookie-settings');
  settings.hidden = false;
  settings.setAttribute('aria-controls',panel.id);
  settings.setAttribute('aria-expanded',String(!panel.hidden));
  const controls = panel.querySelector('.cookie-panel__preferences');
  const switchInput = panel.querySelector('input');
  let detailMode = false;
  function translate() {
    const lang = document.documentElement.lang;
    const t = copy[lang] || copy.en;
    const e = extra[lang] || extra.en;
    const map = {
      'h2':detailMode ? e[0] : t[0],
      '.cookie-panel__intro':detailMode ? e[7] : t[1],
      '[data-choice="accepted"]':t[2],
      '[data-choice="necessary"]':t[3],
      '[data-action="settings"]':e[0],
      '[data-action="save"]':e[4],
      '[data-action="back"]':e[5],
      '.cookie-panel__privacy':e[6],
      '.cookie-panel__option strong':e[1],
      '.cookie-panel__option-copy':e[2],
      '.cookie-panel__necessary':e[3]
    };
    for (const [selector,value] of Object.entries(map)) panel.querySelector(selector).textContent = value;
    switchInput.setAttribute('aria-label', e[1]);
    settings.textContent=e[0];
  }
  function showPreferences(open) {
    detailMode = open;
    controls.hidden = !open;
    panel.querySelector('[data-action="settings"]').hidden = open;
    panel.querySelector('[data-action="save"]').hidden = !open;
    panel.querySelector('[data-action="back"]').hidden = !open;
    if (open) switchInput.checked = choice === 'accepted';
    translate();
  }
  function setChoice(value) {
    const wasAccepted = choice === 'accepted';
    choice = value;
    try { localStorage.setItem(key,JSON.stringify({value:choice,expires:Date.now()+expiry})); } catch {}
    panel.hidden = true;
    settings.setAttribute('aria-expanded','false');
    if (choice === 'accepted') enableAnalytics();
    else if (isLive && wasAccepted) {
      window['ga-disable-'+measurementId] = true;
      removeAnalyticsCookies();
      location.reload();
    }
  }
  translate();
  new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  panel.addEventListener('click',event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.choice) setChoice(button.dataset.choice);
    else if (button.dataset.action === 'settings') showPreferences(true);
    else if (button.dataset.action === 'back') showPreferences(false);
    else if (button.dataset.action === 'save') setChoice(switchInput.checked ? 'accepted' : 'necessary');
  });
  settings.addEventListener('click',() => {
    panel.hidden = false; showPreferences(true);
    settings.setAttribute('aria-expanded','true');
    switchInput.focus({preventScroll:true});
  });
  panel.addEventListener('keydown',event => {
    if (event.key === 'Escape' && choice) {
      panel.hidden = true;
      settings.setAttribute('aria-expanded','false');
      settings.focus({preventScroll:true});
    }
  });
  if (choice === 'accepted') enableAnalytics();
  else if (isLive) removeAnalyticsCookies();
})();
