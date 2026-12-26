'use strict';

(() => {
  const allowed = new Set(['tiktok', 'instagram', 'youtube', 'facebook']);
  const requested = new URLSearchParams(location.search).get('utm_source');
  let source = allowed.has(requested) ? requested : null;

  if (!source && document.referrer) {
    const host = new URL(document.referrer).hostname.toLowerCase();
    const domains = {tiktok: ['tiktok.com'], instagram: ['instagram.com'], youtube: ['youtube.com', 'youtu.be'], facebook: ['facebook.com', 'fb.com']};
    source = Object.keys(domains).find(name => domains[name].some(domain => host === domain || host.endsWith('.' + domain))) || null;
  }

  const steam = document.getElementById('steam-link');
  const url = new URL(steam.href);
  url.searchParams.set('utm_source', source || 'inkjoy.studio');
  steam.href = url.href;
  window.inkjoyAnalyticsSource = source;
})();
