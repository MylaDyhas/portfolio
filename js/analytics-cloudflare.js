'use strict';
(() => {
  // Public Web Analytics site token (not a secret API credential).
  // The token belongs to the free Web Analytics site registered for this hostname.
  const siteToken = '35ff6b6b939a493980f7af1d192f9179';
  if (!/^[a-f0-9]{32}$/i.test(siteToken)) return;
  if (location.hostname !== 'myladyhas.github.io' || !location.pathname.startsWith('/portfolio/')) return;
  if (navigator.globalPrivacyControl === true || navigator.doNotTrack === '1') return;
  const beacon = document.createElement('script');
  beacon.type = 'module';
  beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  beacon.setAttribute('data-cf-beacon',JSON.stringify({token:siteToken}));
  document.body.append(beacon);
})();
